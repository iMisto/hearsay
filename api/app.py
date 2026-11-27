"""The HTTP app. For now only liveness and a retrieval benchmark; the game routes come in milestone 3."""

import json
import time

from fastapi import FastAPI

from . import models
from .cards import ROOT
from .db import connect
from .search import IN_K, OUT_K, search

app = FastAPI(title="Hearsay")

_BENCH_QUESTION = "Who chained up the pier at midnight?"
_BENCH_HOLDS = ["public", "district:docks", "place:blue-lantern", "npc:rosie"]
_cold = True


@app.get("/health")
def health() -> dict:
    return {"ok": True}


@app.get("/bench")
def bench() -> dict:
    """Time one turn's retrieval. Returns timings and counts only, never card text."""
    global _cold
    cold, _cold = _cold, False
    prefix = json.loads((ROOT / "api" / "tuned.json").read_text())["query_prefix"]
    ms = {}

    def timed(name, fn):
        start = time.perf_counter()
        result = fn()
        ms[name] = round((time.perf_counter() - start) * 1000)
        return result

    vector = timed("embed", lambda: models.embed_query(_BENCH_QUESTION, prefix))
    conn = timed("connect", connect)
    try:
        in_hits = timed("search_in", lambda: search(conn, _BENCH_QUESTION, _BENCH_HOLDS, in_scope=True, k=IN_K, vector=vector))
        out_hits = timed("search_out", lambda: search(conn, _BENCH_QUESTION, _BENCH_HOLDS, in_scope=False, k=OUT_K, vector=vector))
    finally:
        conn.close()
    return {"cold": cold, "ms": ms, "total_ms": sum(ms.values()), "in_scope": len(in_hits), "out_of_scope": len(out_hits)}
