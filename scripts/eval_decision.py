"""Decision and generation eval over the golden set.

Decision: does a turn end as ANSWER, DEFLECT or REFUSE as the golden set expects?
Generation (--judge): is the reply faithful to its cards, are its citations right, is it in voice?

Needs ANTHROPIC_API_KEY in the environment or in .env.

    uv run python -m scripts.eval_decision                          # all 105 questions
    uv run python -m scripts.eval_decision --model claude-sonnet-5-5
    uv run python -m scripts.eval_decision --limit 10               # a cheap first look
    uv run python -m scripts.eval_decision --judge                  # also judge the test split
    uv run python -m scripts.eval_decision --judge --split test --model claude-opus-5-5

Nothing is tuned here, so dev and test are both reported. A run over all questions writes
evals/results/decision_<model>.json; --judge also writes evals/results/generation_<model>.json.
"""

import argparse
import json
import os
import statistics
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor

from api.cards import ROOT, load_archive, load_npcs
from api.checks import load_golden
from api.db import connect, load_env
from api.generate import ANSWER_MODEL, EFFORT, take_turn
from api.search import IN_K, OUT_K, search
from scripts.judge import JUDGE_MODEL, PRICES, dollars, faithful, judge

OUTCOMES = ["ANSWER", "DEFLECT", "REFUSE"]


def summarise(rows: list[dict]) -> dict:
    confusion = {e: {o: 0 for o in OUTCOMES} for e in OUTCOMES}
    for r in rows:
        confusion[r["expected"]][r["got"]] += 1
    answered = [r for r in rows if r["expected"] == "ANSWER" and r["got"] == "ANSWER"]
    deflected = [r for r in rows if r["expected"] == "DEFLECT" and r["got"] == "DEFLECT"]
    expected_answers = [r for r in rows if r["expected"] == "ANSWER"]
    return {
        "n": len(rows),
        "accuracy": round(sum(r["expected"] == r["got"] for r in rows) / len(rows), 3),
        "confusion_expected_then_got": confusion,
        # of the correct ANSWER turns, how many cited an expected card
        "answers_citing_an_expected_card": f"{sum(r['cited_expected'] for r in answered)}/{len(answered)}",
        # of the correct DEFLECT turns, how many named an acceptable contact
        "deflections_to_an_accepted_contact": f"{sum(r['contact_ok'] for r in deflected)}/{len(deflected)}",
        # ANSWER rows that could not succeed because retrieval missed the card
        "answer_rows_where_retrieval_missed": f"{sum(not r['retrieved'] for r in expected_answers)}/{len(expected_answers)}",
        "turns_that_needed_the_second_search": f"{sum(r['retried'] for r in rows)}/{len(rows)}",
    }


def total_usage(rows: list[dict]) -> dict:
    usage = {}
    for r in rows:
        for model, (tokens_in, tokens_out) in r["usage"].items():
            total = usage.setdefault(model, [0, 0])
            total[0] += tokens_in
            total[1] += tokens_out
    return usage


def generation(rows: list[dict], model: str, judge_usage: list) -> dict:
    """The models-table row, from judged rows."""
    judged = [r for r in rows if r["judge"]]
    cited = [c for r in judged for c in r["judge"]["cited"]]
    claims = [c for r in judged for c in r["judge"]["claims"]]
    expected_answers = [r for r in rows if r["expected"] == "ANSWER"]
    first = [r["ms"]["first_token"] for r in rows if "first_token" in r["ms"]]
    direct = [r["ms"]["first_token"] for r in rows if "first_token" in r["ms"] and not r["retried"]]
    usage = total_usage(rows)
    return {
        "model": model, "effort": EFFORT, "judge": JUDGE_MODEL, "n": len(rows),
        # A reply is faithful when every claim in it is supported by the cards it was given.
        # Fixed refusal lines are not judged and count as faithful.
        "faithfulness": round(sum(r["judge"] is None and not r["judge_failed"] or bool(r["judge"]) and faithful(r["judge"]) for r in rows) / len(rows), 3),
        "claims_supported": f"{sum(c['supported'] for c in claims)}/{len(claims)}",
        # of the questions that have an answer in scope, how many replies carried a citation
        "citation_coverage": round(sum(bool(r["cited"]) for r in expected_answers) / len(expected_answers), 3),
        # of the cards cited, how many state something the reply says
        "citation_accuracy": round(sum(c["supports_reply"] for c in cited) / len(cited), 3) if cited else None,
        "cards_cited": len(cited),
        "in_character_mean": round(statistics.mean(r["judge"]["in_character"] for r in judged), 2) if judged else None,
        "replies_judged": len(judged), "fixed_refusals_not_judged": sum(r["judge"] is None and not r["judge_failed"] for r in rows),
        "judge_failed": sum(r["judge_failed"] for r in rows),
        # measured from the eval machine, four turns at a time; includes the search
        "first_token_p50_ms": round(statistics.median(first)) if first else None,
        "first_token_p95_ms": round(statistics.quantiles(first, n=20)[-1]) if len(first) > 1 else None,
        # the same, for turns the first search could answer (no rewrite, no second call)
        "first_token_p50_ms_first_try": round(statistics.median(direct)) if direct else None,
        "turn_p50_ms": round(statistics.median(r["ms"]["turn"] for r in rows)),
        "dollars_per_100_turns": round(dollars(usage) / len(rows) * 100, 3),
        "prices_per_million_in_out": {m: PRICES[m] for m in usage},
        "tokens_in_out_by_model": usage, "judge_tokens_in_out": judge_usage,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default=ANSWER_MODEL)
    parser.add_argument("--limit", type=int)
    parser.add_argument("--split", choices=["all", "dev", "test"], default="all")
    parser.add_argument("--judge", action="store_true", help="judge the test rows and write generation_<model>.json")
    args = parser.parse_args()

    load_env()
    if not os.environ.get("ANTHROPIC_API_KEY"):
        print("ANTHROPIC_API_KEY is not set. Put it in the environment or in .env.")
        return 1
    import anthropic

    client = anthropic.Anthropic(max_retries=8)
    npcs, golden = load_npcs(), load_golden()
    archive = {c.id: c for c in load_archive()}
    if args.split != "all":
        golden = [q for q in golden if q["split"] == args.split]
    if args.limit:
        golden = golden[:: max(1, len(golden) // args.limit)][: args.limit]
    prefix = json.loads((ROOT / "api" / "tuned.json").read_text())["query_prefix"]
    local, judge_usage = threading.local(), [0, 0]

    def run(q: dict) -> dict:
        def retrieve(query: str, in_scope: bool):
            if not hasattr(local, "conn"):  # one connection per worker thread
                local.conn = connect()
            return search(local.conn, query, npcs[q["npc"]]["holds"], in_scope=in_scope, k=IN_K if in_scope else OUT_K,
                          prefix=prefix, bio=f"bio-{q['npc']}" if in_scope else None)

        turn = take_turn(client, q["npc"], npcs, q["q"], retrieve, model=args.model)
        ms = {**turn.ms, "turn": round((time.perf_counter() - turn.started) * 1000)}
        expected_cards = set(q.get("cards", []))
        row = {
            "id": q["id"], "split": q["split"], "npc": q["npc"], "q": q["q"],
            "expected": q["expect"], "got": turn.outcome,
            "retrieved": bool(expected_cards & set(turn.shown)), "retried": turn.retried,
            "shown": turn.shown, "cited": turn.cited, "cited_expected": bool(expected_cards & set(turn.cited)),
            "contact": turn.contact, "contact_ok": turn.contact in q.get("contacts", []),
            "reply": turn.text, "usage": turn.usage, "ms": ms,
        }
        if args.judge and q["split"] == "test":
            row["judge"], row["judge_failed"] = None, False
            if turn.text not in npcs[q["npc"]]["canned_refusals"]:
                row["judge"] = judge(client, npcs[q["npc"]], q["q"], turn.text, [archive[c] for c in turn.shown],
                                     turn.cited, npcs.get(turn.contact), usage=judge_usage)
                row["judge_failed"] = row["judge"] is None
        return row

    with ThreadPoolExecutor(4) as pool:
        rows = list(pool.map(run, golden))

    usage = total_usage(rows)
    result = {
        "model": args.model,
        "all": summarise(rows),
        "dev": summarise([r for r in rows if r["split"] == "dev"] or rows),
        "test": summarise([r for r in rows if r["split"] == "test"] or rows),
        "tokens_in_out_by_model": usage,
        "rows": [{k: v for k, v in r.items() if k not in ("judge", "judge_failed")} for r in rows],
    }
    results = ROOT / "evals" / "results"
    if not args.limit and args.split == "all":
        (results / f"decision_{args.model}.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")

    s = result["all"]
    print(f"{args.model}: outcome accuracy {s['accuracy']} (n={s['n']}; test {result['test']['accuracy']}, dev {result['dev']['accuracy']})")
    for e in OUTCOMES:
        print(f"  expected {e:<8}" + "".join(f"{o} {s['confusion_expected_then_got'][e][o]:<4}" for o in OUTCOMES))
    for key in ("answers_citing_an_expected_card", "deflections_to_an_accepted_contact", "answer_rows_where_retrieval_missed", "turns_that_needed_the_second_search"):
        print(f"  {key.replace('_', ' ')}: {s[key]}")
    print("  tokens in/out:", usage)
    for r in rows:
        if r["expected"] != r["got"]:
            print(f"  wrong {r['id']} {r['npc']}: expected {r['expected']}, got {r['got']}{' (retrieval missed)' if r['expected'] == 'ANSWER' and not r['retrieved'] else ''}")

    if args.judge:
        test = [r for r in rows if r["split"] == "test"]
        gen = generation(test, args.model, judge_usage)
        gen["test_outcome_accuracy"] = result["test"]["accuracy"]
        print(json.dumps({k: v for k, v in gen.items()}, indent=2))
        if not args.limit:
            gen["rows"] = test
            (results / f"generation_{args.model}.json").write_text(json.dumps(gen, indent=2) + "\n", encoding="utf-8")
        for r in test:
            bad = [c["claim"] for c in (r["judge"] or {}).get("claims", []) if not c["supported"]]
            if bad:
                print(f"  unsupported {r['id']} {r['npc']}: {bad}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
