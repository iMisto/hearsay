"""Load the archive into the database. Safe to rerun: it replaces every row in one transaction.

    uv run python -m scripts.ingest
"""

import sys

from api import models
from api.cards import load_archive, load_npcs
from api.checks import check_all, load_case
from api.db import SCHEMA, connect, vector_literal


def main() -> int:
    cards = load_archive()
    errors = check_all(cards, load_npcs())
    if errors:
        print("\n".join(errors))
        return 1
    vectors = models.embed([c.text for c in cards])
    with connect(direct=True) as conn:
        conn.execute(SCHEMA)
        conn.execute("TRUNCATE cards")
        with conn.cursor() as cur:
            cur.executemany(
                "INSERT INTO cards (id, type, title, date, scope, header, body, embedding)"
                " VALUES (%s, %s, %s, %s, %s, %s, %s, %s::vector)",
                [(c.id, c.type, c.title, c.date, list(c.scope), c.header, c.body, vector_literal(v))
                 for c, v in zip(cards, vectors)],
            )
        case = load_case()
        conn.execute("DELETE FROM solution")
        conn.execute("INSERT INTO solution (culprit, evidence, evidence_needed, epilogue) VALUES (%s, %s, %s, %s)",
                     [case["culprit"], case["evidence"], case["evidence_needed"], case["epilogue"].strip()])
        count, withheld = conn.execute("SELECT count(*), count(*) FILTER (WHERE scope = '{}') FROM cards").fetchone()
    print(f"ingested {count} cards ({withheld} withheld)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
