"""Retrieval eval over the golden set's ANSWER rows. No API key needed.

    uv run python -m scripts.eval_retrieval          # choose settings on dev, report on test
    uv run python -m scripts.eval_retrieval --check  # also fail if a test metric is under its floor

Writes evals/results/retrieval.json, and the chosen settings to api/tuned.json.
"""

import json
import statistics
import sys
import time

from api import models
from api.cards import ROOT, load_npcs
from api.checks import load_golden
from api.db import connect
from api.search import IN_K, search

RESULTS = ROOT / "evals" / "results"
TUNED = ROOT / "api" / "tuned.json"
FLOORS = ROOT / "evals" / "floors.json"
MODES = ("vector", "keyword", "hybrid")


def rank_metrics(rows: list[tuple[list[str], list[str]]], k: int = IN_K) -> dict:
    """rows: (expected card ids, returned ids best first). Any expected card in the top k is a hit."""
    hits, rr = 0, 0.0
    for expected, returned in rows:
        ranks = [i + 1 for i, cid in enumerate(returned[:k]) if cid in expected]
        hits += bool(ranks)
        rr += 1 / ranks[0] if ranks else 0
    return {"n": len(rows), f"recall_at_{k}": round(hits / len(rows), 3), "mrr": round(rr / len(rows), 3)}


def main() -> int:
    npcs = load_npcs()
    answers = [q for q in load_golden() if q["expect"] == "ANSWER"]
    recall = f"recall_at_{IN_K}"

    with connect() as conn:
        conn.execute("SELECT 1")  # wake the database before anything is timed

        # Query prefix: hybrid recall on the dev rows, with and without. Ties keep it off.
        def dev_metrics(prefix):
            return rank_metrics([
                (q["cards"], [h.id for h in search(conn, q["q"], npcs[q["npc"]]["holds"], in_scope=True, k=IN_K, prefix=prefix)])
                for q in answers if q["split"] == "dev"])

        by_prefix = {p: dev_metrics(p) for p in (False, True)}
        prefix = (by_prefix[True][recall], by_prefix[True]["mrr"]) > (by_prefix[False][recall], by_prefix[False]["mrr"])

        rows = {m: {} for m in MODES}
        ms = {m: [] for m in MODES}
        for q in answers:
            start = time.perf_counter()
            vector = models.embed_query(q["q"], prefix)
            embed_ms = (time.perf_counter() - start) * 1000
            for mode in MODES:
                start = time.perf_counter()
                hits = search(conn, q["q"], npcs[q["npc"]]["holds"], in_scope=True, k=IN_K, mode=mode, vector=vector)
                ms[mode].append((time.perf_counter() - start) * 1000 + (embed_ms if mode != "keyword" else 0))
                rows[mode][q["id"]] = (q["cards"], [h.id for h in hits])

    result = {
        "k": IN_K,
        "query_prefix": prefix,
        "prefix_on_dev": {"without": by_prefix[False], "with": by_prefix[True]},
        "variants": {
            m: {split: rank_metrics([rows[m][q["id"]] for q in answers if q["split"] == split]) for split in ("dev", "test")}
            | {"p50_ms": round(statistics.median(ms[m]))}
            for m in MODES
        },
        "misses_test": sorted(q["id"] for q in answers if q["split"] == "test" and not set(q["cards"]) & set(rows["hybrid"][q["id"]][1])),
    }
    RESULTS.mkdir(parents=True, exist_ok=True)
    (RESULTS / "retrieval.json").write_text(json.dumps(result, indent=2) + "\n")
    TUNED.write_text(json.dumps({"query_prefix": prefix}, indent=2) + "\n")

    test = {m: result["variants"][m]["test"] for m in MODES}
    print(f"query prefix: {'on' if prefix else 'off'}  (dev {recall} without {by_prefix[False][recall]}, with {by_prefix[True][recall]})")
    print(f"{'variant':<10}{'recall@' + str(IN_K):>10}{'MRR':>7}{'p50 ms':>8}   (test, n={test['hybrid']['n']})")
    for m in MODES:
        print(f"{m:<10}{test[m][recall]:>10}{test[m]['mrr']:>7}{result['variants'][m]['p50_ms']:>8}")
    print("missed on test:", ", ".join(result["misses_test"]) or "none")

    if "--check" in sys.argv:
        floor = json.loads(FLOORS.read_text())[recall]
        if test["hybrid"][recall] < floor:
            print(f"{recall}: {test['hybrid'][recall]} is under the floor {floor}")
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
