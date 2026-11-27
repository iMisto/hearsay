"""Print the best unscoped hits for each "not in the archive" question, to be read by hand.

    uv run python -m scripts.audit_refuse

A question that one of its hits answers belongs in another group of the golden set.
Withheld cards are named but not printed: this output may be pasted into public places.
"""

import json

from api.cards import ROOT
from api.checks import load_golden
from api.db import connect
from api.search import search

TOP = 3

if __name__ == "__main__":
    prefix = json.loads((ROOT / "api" / "tuned.json").read_text())["query_prefix"]
    questions = [q for q in load_golden() if q["expect"] == "REFUSE" and q["id"].startswith("r")]
    with connect() as conn:
        for q in questions:
            print(f"\n{q['id']} ({q['npc']}): {q['q']}")
            # no tags held, out of scope: every card in the archive
            for hit in search(conn, q["q"], [], in_scope=False, k=TOP, prefix=prefix):
                body = hit.body.replace("\n", " ") if hit.scope else "(withheld card, not printed)"
                print(f"  {hit.id}: {body[:230]}")
