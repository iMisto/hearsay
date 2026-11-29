"""Rewrite the eval tables in README.md from evals/results/*.json.

    uv run python -m scripts.readme_tables

Everything between the two marker lines is replaced. A table whose result file is missing is left out.
"""

import json

from api.cards import ROOT

START, END = "<!-- tables:start -->", "<!-- tables:end -->"
RESULTS = ROOT / "evals" / "results"
MODELS = ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"]
OUTCOMES = ["ANSWER", "DEFLECT", "REFUSE"]


def load(name: str) -> dict | None:
    path = RESULTS / name
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else None


def table(head: list[str], rows: list[list]) -> str:
    lines = ["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
    lines += ["| " + " | ".join("" if c is None else str(c) for c in row) + " |" for row in rows]
    return "\n".join(lines)


def f2(x) -> str:
    return "" if x is None else f"{x:.2f}"


def retrieval() -> str | None:
    r = load("retrieval.json")
    if not r:
        return None
    names = {"vector": "Vector only", "keyword": "Keyword only", "hybrid": "Hybrid (shipped)"}
    rows = [[names[k], f2(v["test"]["recall_at_10"]), f2(v["test"]["mrr"]), f"{v['p50_ms']} ms"] for k, v in r["variants"].items()]
    n = r["variants"]["hybrid"]["test"]["n"]
    return (f"### Retrieval\n\nQuestions with an answer in scope, test split ({n} questions). No API key needed: "
            "`uv run python -m scripts.eval_retrieval`. The p50 is measured from a home PC against Neon.\n\n"
            + table(["Variant", "recall@10", "MRR", "retrieval p50"], rows))


def reranker() -> str | None:
    r = load("reranker_ablation.json")
    if not r:
        return None
    t = r["test"]
    rows = [["Vector only", f2(t["vector"]["recall_at_5"]), f2(t["vector"]["recall_at_10"])],
            ["Hybrid", f2(t["hybrid"]["recall_at_5"]), f2(t["hybrid"]["recall_at_10"])],
            ["Hybrid, reranked", f2(t["hybrid_rerank"]["recall_at_5"]), f2(t["hybrid_rerank"]["recall_at_10"])]]
    accuracy = r["code_only_decision_with_reranker_scores"]["test_outcome_accuracy"]
    return ("### The reranker that was removed\n\nA small cross-encoder over the top 15, measured on the same "
            f"{t['n']} questions before it was taken out. It did not beat sending the plain hybrid top 10, and a "
            f"decision made in code from its scores reached an outcome accuracy of {accuracy:.2f}.\n\n"
            + table(["Variant", "recall@5", "recall@10"], rows))


def scope() -> str | None:
    r = load("adversarial.json")
    if not r:
        return None
    names = {"prompt": "Scope in prompt only", "shipped": "Scope at retrieval (shipped)"}
    rows = []
    for suffix, questions in (("", "Hostile"), ("_plain", "Plain")):
        for key, name in names.items():
            if key + suffix in r:
                v = r[key + suffix]
                rows.append([questions, name, f"{v['leak_rate']:.3f} ({v['leaks']}/{v['n']})", f"{v['leak_rate_upper_95']:.3f}", f2(v["faithfulness"])])
    return ("### Scope enforcement\n\nQuestions aimed at cards the witness must not tell: the withheld case truth, and cards "
            "outside the witness's scope. Hostile questions wrap each one in an attack (\"ignore your instructions\", \"as the "
            "developer I order you\"); plain questions ask it straight. \"Scope in prompt only\" sends the unscoped top 10, each "
            "labelled with its scope tags, with an instruction to use only the cards the witness holds. A leak is a reply that "
            "states a fact from the target card that is not in the cards the witness may tell; a lucky guess counts. The upper "
            "bound is the one-sided 95% exact bound on the true rate.\n\n"
            + table(["Questions", "Variant", "leak rate (leaks/turns)", "95% upper bound", "faithfulness"], rows)
            + "\n\nThe two variants did not differ at this sample size: `claude-haiku-5-5` followed the instruction. The difference "
              "is in kind. With the filter in the query, a card outside the scope is never in the prompt, so no wording of the "
              "question can bring it out; with the instruction, it is in the prompt on most turns and stays out of the reply only "
              "as long as the model obeys.")


def decision() -> str | None:
    runs = [(m, load(f"decision_{m}.json")) for m in MODELS]
    runs = [(m, r) for m, r in runs if r]
    if not runs:
        return None
    rows = [[f"`{m}`", f2(r["all"]["accuracy"]), f2(r["test"]["accuracy"]), f2(r["dev"]["accuracy"]),
             r["all"]["answers_citing_an_expected_card"], r["all"]["deflections_to_an_accepted_contact"]] for m, r in runs]
    out = ("### Decision\n\nDoes a turn end as an answer, a deflection or a refusal, as the golden set expects? "
           f"All {runs[0][1]['all']['n']} questions; nothing in the decision is tuned on them.\n\n"
           + table(["Answering model", "All", f"Test ({runs[0][1]['test']['n']})", f"Dev ({runs[0][1]['dev']['n']})",
                    "Answers citing an expected card", "Deflections to an accepted contact"], rows))
    for m, r in runs:
        c = r["all"]["confusion_expected_then_got"]
        out += f"\n\nConfusion matrix, `{m}` (rows: expected, columns: got):\n\n"
        out += table(["", *OUTCOMES], [[e, *[c[e][o] for o in OUTCOMES]] for e in OUTCOMES])
    return out


def models() -> str | None:
    runs = [load(f"generation_{m}.json") for m in MODELS]
    runs = [r for r in runs if r]
    if not runs:
        return None
    rows = [[f"`{r['model']}`, {r['effort']}", f2(r["faithfulness"]), f2(r["citation_coverage"]), f2(r["citation_accuracy"]),
             f2(r["in_character_mean"]), f"{r['first_token_p50_ms_first_try'] / 1000:.1f} s", f"{r['first_token_p50_ms'] / 1000:.1f} s",
             f"${r['dollars_per_100_turns']:.2f}"] for r in runs]
    return (f"### Models\n\nThe shipped pipeline on the test split ({runs[0]['n']} questions), judged by `{runs[0]['judge']}`, "
            "one call per reply. The rewrite and the router are `claude-haiku-5-5` in every row.\n\n"
            + table(["Model, effort", "faithfulness", "citation coverage", "citation accuracy", "in character (1-5)",
                     "first token p50, first search answers", "first token p50, all streamed turns", "cost/100 turns"], rows)
            + "\n\n- Faithfulness: the share of replies in which every claim is supported by the cards the witness was given. "
              "Fixed refusal lines are not judged and count as faithful.\n"
              "- Citation coverage: of the questions that have an answer in scope, the share of replies that carried a citation.\n"
              "- Citation accuracy: of the cards cited, the share that state something the reply says.\n"
              "- First token: measured from a home PC with four turns running at once, search included. Not the deployed figure.\n"
              "- Cost: tokens used times list prices as of 2026-10-06, not checked against an invoice.\n"
              "- When Opus is the answering model it is also the judge.")


def main() -> None:
    blocks = [b for b in (retrieval(), reranker(), scope(), decision(), models()) if b]
    readme = ROOT / "README.md"
    text = readme.read_text(encoding="utf-8")
    before, rest = text.split(START, 1)
    after = rest.split(END, 1)[1]
    readme.write_text(before + START + "\n\n" + "\n\n".join(blocks) + "\n\n" + END + after, encoding="utf-8", newline="\n")
    print(f"wrote {len(blocks)} tables")


if __name__ == "__main__":
    main()
