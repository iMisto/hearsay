"""Decision eval: does a turn end as ANSWER, DEFLECT or REFUSE as the golden set expects?

Needs ANTHROPIC_API_KEY in the environment or in .env.

    uv run python -m scripts.eval_decision                          # all 105 questions
    uv run python -m scripts.eval_decision --model claude-sonnet-5-5
    uv run python -m scripts.eval_decision --limit 10               # a cheap first look

Nothing is tuned here, so dev and test are both reported. Writes evals/results/decision_<model>.json.
"""

import argparse
import json
import os
import sys
import threading
from concurrent.futures import ThreadPoolExecutor

from api.cards import ROOT, load_npcs
from api.checks import load_golden
from api.db import connect, load_env
from api.generate import ANSWER_MODEL, take_turn
from api.search import IN_K, OUT_K, search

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


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default=ANSWER_MODEL)
    parser.add_argument("--limit", type=int)
    args = parser.parse_args()

    load_env()
    if not os.environ.get("ANTHROPIC_API_KEY"):
        print("ANTHROPIC_API_KEY is not set. Put it in the environment or in .env.")
        return 1
    import anthropic

    client = anthropic.Anthropic(max_retries=5)
    npcs, golden = load_npcs(), load_golden()
    if args.limit:
        golden = golden[:: max(1, len(golden) // args.limit)][: args.limit]
    prefix = json.loads((ROOT / "api" / "tuned.json").read_text())["query_prefix"]

    conn, lock = connect(), threading.Lock()

    def run(q: dict) -> dict:
        def retrieve(query: str, in_scope: bool):
            with lock:  # one connection and one model session, shared by the worker threads
                return search(conn, query, npcs[q["npc"]]["holds"], in_scope=in_scope, k=IN_K if in_scope else OUT_K,
                              prefix=prefix, bio=f"bio-{q['npc']}" if in_scope else None)

        turn = take_turn(client, q["npc"], npcs, q["q"], retrieve, model=args.model)
        expected_cards = set(q.get("cards", []))
        return {
            "id": q["id"], "split": q["split"], "npc": q["npc"], "q": q["q"],
            "expected": q["expect"], "got": turn.outcome,
            "retrieved": bool(expected_cards & set(turn.shown)), "retried": turn.retried,
            "cited": turn.cited, "cited_expected": bool(expected_cards & set(turn.cited)),
            "contact": turn.contact, "contact_ok": turn.contact in q.get("contacts", []),
            "reply": turn.text, "usage": turn.usage,
        }

    with ThreadPoolExecutor(4) as pool:
        rows = list(pool.map(run, golden))
    conn.close()

    usage = {}
    for r in rows:
        for model, (tokens_in, tokens_out) in r["usage"].items():
            total = usage.setdefault(model, [0, 0])
            total[0] += tokens_in
            total[1] += tokens_out
    result = {
        "model": args.model,
        "all": summarise(rows),
        "dev": summarise([r for r in rows if r["split"] == "dev"] or rows),
        "test": summarise([r for r in rows if r["split"] == "test"] or rows),
        "tokens_in_out_by_model": usage,
        "rows": rows,
    }
    if not args.limit:
        out = ROOT / "evals" / "results" / f"decision_{args.model}.json"
        out.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")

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
    return 0


if __name__ == "__main__":
    sys.exit(main())
