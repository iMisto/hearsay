"""Retrieval: scoped hybrid search, and the routing candidates for a deflection."""

from dataclasses import dataclass

from . import models
from .db import vector_literal

RRF_K = 60
LEG_LIMIT = 30
IN_K = 10  # in-scope cards given to Claude
OUT_K = 10  # out-of-scope cards considered for a deflection

# Scope is part of the search itself: both legs rank only the rows the filter lets through.
# plainto_tsquery cleans the input and ANDs the terms; swapping & for | makes it an OR.
_SQL = """
WITH pool AS (
  SELECT id, tsv, embedding FROM cards WHERE {scope}
), query AS (
  SELECT replace(plainto_tsquery('english', %(question)s)::text, '&', '|')::tsquery AS q
), kw AS (
  SELECT id, row_number() OVER (ORDER BY ts_rank_cd(tsv, q) DESC, id) AS r
  FROM pool, query WHERE %(use_kw)s AND tsv @@ q
  ORDER BY r LIMIT {leg}
), vec AS (
  SELECT id, row_number() OVER (ORDER BY embedding <=> %(vector)s::vector, id) AS r
  FROM pool WHERE %(use_vec)s
  ORDER BY r LIMIT {leg}
)
SELECT c.id, c.type, c.title, c.date, c.scope, c.header, c.body, kw.r, vec.r,
       coalesce(1.0 / ({k} + kw.r), 0) + coalesce(1.0 / ({k} + vec.r), 0) AS rrf
FROM kw FULL JOIN vec USING (id) JOIN cards c USING (id)
ORDER BY rrf DESC, c.id LIMIT %(limit)s
"""
_IN_SCOPE = "scope && %(holds)s::text[]"


@dataclass(frozen=True)
class Hit:
    id: str
    type: str
    title: str
    date: object
    scope: tuple[str, ...]
    header: str
    body: str
    kw_rank: int | None
    vec_rank: int | None
    rrf: float


def search(conn, question: str, holds: list[str], *, in_scope: bool | None, k: int, mode: str = "hybrid",
           vector: list[float] | None = None, prefix: bool = False, bio: str | None = None) -> list[Hit]:
    """Hybrid search over the cards an NPC will tell, or over the ones it will not.

    `in_scope=None` searches every card, withheld ones included. Only the scope ablation in the
    evals and the audit use it; the game never does.

    `bio` is the id of a card added to the result when the search missed it: an NPC can
    always say who it is.
    """
    if vector is None and mode != "keyword":
        vector = models.embed_query(question, prefix)
    scope = "%(holds)s::text[] IS NOT NULL" if in_scope is None else _IN_SCOPE if in_scope else f"NOT ({_IN_SCOPE})"
    sql = _SQL.format(scope=scope, leg=LEG_LIMIT, k=RRF_K)
    rows = conn.execute(sql, {
        "question": question, "holds": holds, "limit": k,
        "vector": vector_literal(vector) if vector else None,
        "use_kw": mode != "vector", "use_vec": mode != "keyword",
    }).fetchall()
    hits = [Hit(r[0], r[1], r[2], r[3], tuple(r[4]), r[5], r[6], r[7], r[8], float(r[9])) for r in rows]
    if bio and bio not in {h.id for h in hits}:
        row = conn.execute("SELECT id, type, title, date, scope, header, body FROM cards WHERE id = %s", [bio]).fetchone()
        hits = hits + [Hit(*row[:4], tuple(row[4]), row[5], row[6], None, None, 0.0)]
    return hits


def deflect_candidates(out_hits: list[Hit], npc: dict, npcs: dict) -> list[tuple[Hit, str]]:
    """Out-of-scope hits that one of the NPC's contacts will tell, each with that contact.

    Withheld cards have no scope, so no contact matches and they never appear here.
    The contact is the first match in the sheet's order.
    """
    pairs = []
    for hit in out_hits:
        for contact in npc["contacts"]:
            if set(npcs[contact]["holds"]) & set(hit.scope):
                pairs.append((hit, contact))
                break
    return pairs
