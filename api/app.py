"""The HTTP app: sessions, the witnesses, the notebook and the accusation.

The server holds all game state. The client sends a session id and a question, and gets back
only what that session has earned.
"""

import json
import logging
import os
import time
from functools import lru_cache
from uuid import UUID

from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from . import models
from .cards import ROOT, load_npcs
from .db import connect, load_env
from .generate import PLACES, canned_refusal, dollars, turn_events
from .search import IN_K, OUT_K, search

MAX_QUESTION = 300  # characters
MAX_TURNS = 40  # per session
MAX_ACCUSATIONS = 3  # per session
MIN_WITNESSES = 2  # the evidence must come from this many different witnesses
EVIDENCE_SLOTS = 3
HISTORY = 6  # earlier turns with the same NPC that Claude sees
IP_TURNS_PER_HOUR = 60
SPEND_CAP = float(os.environ.get("SPEND_CAP_USD", "2"))  # dollars a day (UTC) for the whole demo

load_env()
NPCS = load_npcs()
PREFIX = json.loads((ROOT / "api" / "tuned.json").read_text())["query_prefix"]
log = logging.getLogger("hearsay")

app = FastAPI(title="Hearsay")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("WEB_ORIGINS", "http://localhost:3000").split(","),
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-Session-Id"],
)

_BENCH_QUESTION = "Who chained up the pier at midnight?"
_BENCH_HOLDS = ["public", "district:docks", "place:blue-lantern", "npc:rosie"]
_cold = True


class Question(BaseModel):
    question: str = Field(min_length=1, max_length=MAX_QUESTION)


class Accusation(BaseModel):
    suspect: str
    evidence: list[str] = Field(min_length=1, max_length=EVIDENCE_SLOTS)


@lru_cache
def _client():
    import anthropic

    return anthropic.Anthropic()


def _connect():
    conn = connect()
    conn.autocommit = True  # no transaction is held open while a reply streams
    return conn


def _session(conn, session: UUID, lock: bool = False) -> tuple[int, int, bool]:
    """(turns, accusations, solved) for a session, or 404."""
    row = conn.execute("SELECT turns, accusations, solved FROM sessions WHERE id = %s" + (" FOR UPDATE" if lock else ""),
                       [session]).fetchone()
    if row is None:
        raise HTTPException(404, "no such session")
    return row


def _ip(request: Request) -> str:
    # Vercel sets X-Forwarded-For to the client's address, replacing what the client sent.
    forwarded = request.headers.get("x-forwarded-for")
    return forwarded.split(",")[0].strip() if forwarded else request.client.host if request.client else "unknown"


def _over_limit(conn, ip: str) -> bool:
    """Count a turn against its IP. True if that IP, or the whole demo's daily spend, is over its limit."""
    # shortcut: old ip_turns rows are never deleted; prune them if the table ever grows large.
    per_ip = conn.execute(
        "INSERT INTO ip_turns (ip, hour, turns) VALUES (%s, date_trunc('hour', now()), 1) "
        "ON CONFLICT (ip, hour) DO UPDATE SET turns = ip_turns.turns + 1 RETURNING turns", [ip]).fetchone()[0]
    spent = conn.execute("SELECT dollars FROM spend WHERE day = current_date").fetchone()
    return per_ip > IP_TURNS_PER_HOUR or (spent[0] if spent else 0) >= SPEND_CAP


def _sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


@app.get("/health")
def health() -> dict:
    return {"ok": True}


@app.post("/sessions")
def new_session() -> dict:
    with _connect() as conn:
        return {"session": str(conn.execute("INSERT INTO sessions DEFAULT VALUES RETURNING id").fetchone()[0])}


@app.get("/npcs")
def npcs() -> list[dict]:
    return [{"id": key, "name": npc["name"], "role": npc["role"], "location": npc["location"], "sprite": key}
            for key, npc in NPCS.items()]


@app.post("/npcs/{npc_id}/talk")
def talk(npc_id: str, body: Question, request: Request, x_session_id: UUID = Header()) -> StreamingResponse:
    if npc_id not in NPCS:
        raise HTTPException(404, "no such witness")
    conn = _connect()
    try:
        turns, _, _ = _session(conn, x_session_id)
    except Exception:
        conn.close()
        raise
    return StreamingResponse(_talk(conn, x_session_id, npc_id, body.question.strip(), turns, _ip(request)), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


def _talk(conn, session: UUID, npc_id: str, question: str, turns: int, ip: str):
    """The turn as server-sent events: meta, delta, reset, citations, then done."""
    npc = NPCS[npc_id]
    try:
        if turns >= MAX_TURNS or _over_limit(conn, ip):
            yield _sse("delta", {"text": canned_refusal(npc, question)})
            yield _sse("done", {"outcome": "refuse", "limit": True, "turns_left": max(MAX_TURNS - turns, 0)})
            return

        history = conn.execute(
            "SELECT question, reply FROM turns WHERE session = %s AND npc = %s ORDER BY id DESC LIMIT %s",
            [session, npc_id, HISTORY]).fetchall()[::-1]
        # A follow-up ("where was he going?") needs its context, so the previous question is searched with it.
        previous = history[-1][0] + " " if history else ""
        vectors, search_ms = {}, 0

        def retrieve(query: str, in_scope: bool):
            nonlocal search_ms
            start = time.perf_counter()
            text = previous + query
            if text not in vectors:
                vectors[text] = models.embed_query(text, PREFIX)
            hits = search(conn, text, npc["holds"], in_scope=in_scope, k=IN_K if in_scope else OUT_K,
                          vector=vectors[text], bio=f"bio-{npc_id}" if in_scope else None)
            search_ms += round((time.perf_counter() - start) * 1000)
            return hits

        events = turn_events(_client(), npc_id, NPCS, question, retrieve, history=history)
        try:
            while True:
                yield _sse(*next(events))
        except StopIteration as stop:
            turn = stop.value
        except Exception:
            # The model call failed. The witness has nothing to say, and the turn is not counted.
            log.exception("turn failed")
            yield _sse("reset", {})
            yield _sse("delta", {"text": canned_refusal(npc, question)})
            yield _sse("done", {"outcome": "refuse", "failed": True, "turns_left": MAX_TURNS - turns})
            return

        with conn.transaction():
            conn.execute("INSERT INTO turns (session, npc, question, reply, outcome) VALUES (%s, %s, %s, %s, %s)",
                         [session, npc_id, question, turn.text, turn.outcome])
            for card in turn.cited:
                conn.execute("INSERT INTO earned (session, card, npc, quote) VALUES (%s, %s, %s, %s) ON CONFLICT DO NOTHING",
                             [session, card, npc_id, turn.quotes[card]])
            conn.execute("UPDATE sessions SET turns = turns + 1 WHERE id = %s", [session])
            conn.execute("INSERT INTO spend (day, dollars) VALUES (current_date, %s) "
                         "ON CONFLICT (day) DO UPDATE SET dollars = spend.dollars + excluded.dollars", [dollars(turn.usage)])
        contact = NPCS.get(turn.contact)
        yield _sse("done", {
            "outcome": turn.outcome.lower(),
            "contact": contact and {"id": turn.contact, "name": contact["name"], "place": PLACES[contact["location"]]},
            "steps": {"retry": turn.retried, "route": "route" in turn.ms},
            "ms": {"search": search_ms, **turn.ms},
            "turns_left": MAX_TURNS - turns - 1,
        })
    finally:
        conn.close()


_CARD = "c.id, c.type, c.title, c.header, c.body, e.npc, e.quote FROM earned e JOIN cards c ON c.id = e.card WHERE e.session = %s"
_CARD_KEYS = ("id", "type", "title", "header", "body", "npc", "quote")


@app.get("/notebook")
def notebook(x_session_id: UUID = Header()) -> dict:
    """Everything the session has earned, oldest first, and where the game stands."""
    with _connect() as conn:
        turns, accusations, solved = _session(conn, x_session_id)
        rows = conn.execute(f"SELECT {_CARD} ORDER BY e.at, c.id", [x_session_id]).fetchall()
    return {"cards": [dict(zip(_CARD_KEYS, r)) for r in rows], "turns_left": MAX_TURNS - turns,
            "accusations_left": MAX_ACCUSATIONS - accusations, "solved": solved}


@app.get("/cards/{card_id}")
def card(card_id: str, x_session_id: UUID = Header()) -> dict:
    with _connect() as conn:
        row = conn.execute(f"SELECT {_CARD} AND c.id = %s", [x_session_id, card_id]).fetchone()
    if row is None:
        # The same answer for a card that does not exist and one that is not earned.
        raise HTTPException(404, "not in your notebook")
    return dict(zip(_CARD_KEYS, row))


def is_proof(told: dict[str, str], proof: set[str], needed: int) -> bool:
    """Enough evidence cards among those attached ({card: who told it}), from enough witnesses."""
    hits = {card: npc for card, npc in told.items() if card in proof}
    return len(hits) >= needed and len(set(hits.values())) >= MIN_WITNESSES


@app.post("/accuse")
def accuse(body: Accusation, x_session_id: UUID = Header()) -> dict:
    evidence = set(body.evidence)
    with _connect() as conn, conn.transaction():
        _, accusations, solved = _session(conn, x_session_id, lock=True)
        if solved or accusations >= MAX_ACCUSATIONS:
            raise HTTPException(409, "the case is closed")
        told = dict(conn.execute("SELECT card, npc FROM earned WHERE session = %s AND card = ANY(%s)",
                                 [x_session_id, list(evidence)]).fetchall())
        if body.suspect not in NPCS or len(told) != len(evidence):
            raise HTTPException(400, "evidence must come from your notebook")
        culprit, proof, needed, epilogue = conn.execute(
            "SELECT culprit, evidence, evidence_needed, epilogue FROM solution").fetchone()
        correct = body.suspect == culprit and is_proof(told, set(proof), needed)
        conn.execute("UPDATE sessions SET accusations = accusations + 1, solved = %s WHERE id = %s", [correct, x_session_id])
    # A wrong accusation is not told which half was wrong.
    return {"correct": correct, "accusations_left": 0 if correct else MAX_ACCUSATIONS - accusations - 1,
            "epilogue": epilogue if correct else None}


@app.get("/bench")
def bench() -> dict:
    """Time one turn's retrieval. Returns timings and counts only, never card text."""
    global _cold
    cold, _cold = _cold, False
    ms = {}

    def timed(name, fn):
        start = time.perf_counter()
        result = fn()
        ms[name] = round((time.perf_counter() - start) * 1000)
        return result

    vector = timed("embed", lambda: models.embed_query(_BENCH_QUESTION, PREFIX))
    conn = timed("connect", connect)
    try:
        in_hits = timed("search_in", lambda: search(conn, _BENCH_QUESTION, _BENCH_HOLDS, in_scope=True, k=IN_K, vector=vector))
        out_hits = timed("search_out", lambda: search(conn, _BENCH_QUESTION, _BENCH_HOLDS, in_scope=False, k=OUT_K, vector=vector))
    finally:
        conn.close()
    return {"cold": cold, "ms": ms, "total_ms": sum(ms.values()), "in_scope": len(in_hits), "out_of_scope": len(out_hits)}
