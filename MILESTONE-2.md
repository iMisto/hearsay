# Milestone 2: retrieval

Status: draft 1, 2026-11-27. For the owner's review. Nothing here is built.

`SPEC.md` says what the pipeline does. This document says how milestone 2 builds the first three stages of it (retrieve, rerank, decide), how they are measured, and in what order.

## Done when

1. `uv run python -m scripts.ingest` loads all 371 cards into a Neon database from the three source formats.
2. `search()` returns scoped hybrid results, and `rerank()` and `decide()` work on them.
3. The retrieval table and the decision confusion matrix are produced from the golden set by one command, with no API key.
4. The 20 "not in the archive" questions have been checked against the full archive by hand.
5. A throwaway Vercel deploy has measured bundle size, cold start and rerank time, and the hosting decision is made.
6. CI runs the parsers, the consistency checks and the evals on every PR.

Not in this milestone: Claude, sessions, the HTTP API beyond a benchmark route, the game client.

## Decisions

- **No Docker.** Development runs against a Neon branch. CI uses a Postgres service container. This follows `CLAUDE.md`; the two Docker Compose lines in `SPEC.md` are out of date and are corrected with this milestone.
- **Models**, checked against the `fastembed` docs on 2026-11-27:
  - Embeddings: `BAAI/bge-small-en-v1.5`, 384 dimensions. It is the library's default model.
  - Reranker: `Xenova/ms-marco-MiniLM-L-6-v2`, listed at 0.08 GB. `TextCrossEncoder.rerank()` returns raw scores (the docs show values such as -11.5 and 5.5), so the sigmoid in `SPEC.md` is needed.
- **Models ship in the repo's build, not at runtime.** A build script downloads both into `models/`. The code loads them with `specific_model_path` and `local_files_only=True`, so a function instance never tries to download.
- **The withheld cards are in the database.** The out-of-scope search and the leak tests need them. Nothing serves them.
- **No vector adapter package.** Vectors are passed to SQL as a text literal cast to `vector`. One dependency fewer.

## Layout

```
api/
  cards.py       Card record, the three parsers, load_archive()
  checks.py      consistency checks (also run by CI)
  db.py          connection, schema
  models.py      loads the embedder and the reranker once
  search.py      search(), rerank(), decide()
  app.py         FastAPI app: /health and /bench only, for now
scripts/
  fetch_models.py   downloads both models into models/
  ingest.py         archive -> database
  eval_retrieval.py retrieval table, threshold tuning, confusion matrix
  audit_refuse.py   top hits for each "not in the archive" question
tests/           parsers, checks, decide()
evals/results/   retrieval.json, decision.json
pyproject.toml   uv, Python 3.12
```

## Card record and parsers

```python
@dataclass(frozen=True)
class Card:
    id: str
    type: str            # clipping | police_report | letter | rumor | bio | statement | record | truth
    title: str
    date: date | None
    scope: tuple[str, ...]
    body: str
    header: str          # built by the parser, see below
```

| Parser | Input | Notes |
|---|---|---|
| `parse_markdown` | `lore/**/*.md` | YAML frontmatter, then the body |
| `parse_blotter` | `lore/blotter.csv` | One card per row. `type` is `police_report`. The title is "Blotter entry 4466, Ptl. Tully". The body is the summary |
| `parse_letter` | `lore/letters/*.txt` | Header lines up to the first blank line. `type` is `letter`. The title is "Walter Halvorsen to Ida Halvorsen" |

The header line is what makes a question about "Tuesday night" match on the day. Each parser builds it from type, source and date:

- `Clipping, Port Ashby Courier, Tuesday 14 October 1947: Harbor movements`
- `Police blotter, 9th Precinct, Tuesday 14 October 1947, entry 4466, Ptl. Tully`
- `Letter, Tuesday 14 October 1947, from Walter Halvorsen to Ida Halvorsen`
- `Statement: Rosie's account of Tuesday night` (the date is added when the card has one)

The weekday is computed from the date, never typed.

## Consistency checks (`api/checks.py`)

These fail ingestion and CI:

- Card ids are unique. Every type is known. Every scope tag is held by at least one NPC.
- Every NPC has a bio card in its own scope, and its contacts are NPCs.
- `case.yaml`: the culprit is an NPC. Every evidence card exists and at least one NPC can tell it (the solvability check). Every withheld card exists and has an empty scope.
- `evals/golden.yaml`: every card exists. ANSWER cards are in the NPC's scope. DEFLECT cards are outside it, and each listed contact is a contact of the NPC and holds one of them.

The golden-set check exists today as a throwaway Node script. It is rewritten here in Python.

## Database

One Neon project, `hearsay`, with two branches: `main` for the deployed demo and `dev` for development and tuning. Postgres 17.

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE cards (
  id        text PRIMARY KEY,
  type      text NOT NULL,
  title     text NOT NULL,
  date      date,
  scope     text[] NOT NULL,
  header    text NOT NULL,
  body      text NOT NULL,
  tsv       tsvector GENERATED ALWAYS AS (to_tsvector('english', header || ' ' || body)) STORED,
  embedding vector(384) NOT NULL
);
CREATE INDEX cards_tsv ON cards USING gin (tsv);
```

There is no vector index: 371 rows are scanned exactly. Ingestion truncates and reloads the table in one transaction, so it can be rerun at any time. The embedded text is the header and the body.

## Search

```python
search(question: str, holds: list[str], *, in_scope: bool, k: int, mode: str = "hybrid") -> list[Hit]
```

`mode` is `vector`, `keyword` or `hybrid`, so the eval can run each row of the retrieval table through the same function.

- **Scope filter.** In scope: `scope && %(holds)s`. Out of scope: `NOT (scope && %(holds)s)`, which includes the withheld cards because their scope is empty. The filter is inside both legs, before ranking.
- **Keyword leg.** `plainto_tsquery('english', question)` cleans the input and drops stop words, and its `&` operators are replaced with `|` to get OR. Ranked with `ts_rank_cd`, top 30.
- **Vector leg.** Cosine distance (`<=>`) to the question's embedding, top 30.
- **Fusion.** Reciprocal rank fusion with k = 60 in the same SQL statement, then the top `k`.

One statement per search, so one round trip. The pipeline calls it twice: in scope with k = 15, out of scope with k = 10.

To settle on the dev split: `bge-small-en-v1.5` was trained with an instruction prefix on queries. The `fastembed` docs show that `query_embed` does not add one for this model. Both ways are measured, and the better one is kept.

## Rerank and decide

`rerank(question, hits)` scores the header and body of each hit with the cross-encoder and applies a sigmoid. Both lists go through in one batch of up to 25.

`decide(in_hits, out_hits, npc, npcs, t_answer)` is a pure function with no database or model access, which makes it easy to test:

1. ANSWER when any in-scope hit scores at or above `t_answer`. The top 5 are returned.
2. Otherwise DEFLECT when an out-of-scope hit scores at or above `t_answer` and one of the NPC's contacts holds a tag in that card's scope. The first such contact in the sheet's order is named.
3. Otherwise REFUSE.

## Evals

`scripts/eval_retrieval.py` writes `evals/results/retrieval.json` and `decision.json`.

- **Retrieval table** (the 54 ANSWER rows; test split reported): recall@5, MRR and p50 time for vector only, keyword only, hybrid, and hybrid with the reranker.
- **Threshold.** `t_answer` is swept from 0.05 to 0.95 in steps of 0.05 on the dev split. The value with the best outcome accuracy is kept and written to a config file.
- **Decision** (all 105 rows; test split reported): outcome accuracy and the 3 × 3 confusion matrix.

`scripts/audit_refuse.py` prints the three best unscoped hits for each of the 20 "not in the archive" questions. They are read by hand. A question that a card answers is rewritten or moved to another group.

Expect some DEFLECT rows to fail honestly. For example, a witness may hold a public clipping that is close to the question but lacks the detail asked for. Those failures go in the README, not out of the golden set.

## Throwaway deploy

This is the gate for the hosting decision, so it comes before the evals.

A minimal Vercel project with `api/app.py`, both models in the bundle, and the dev database. `GET /bench` runs one in-scope and one out-of-scope search for a fixed question, reranks 25 cards, and returns the time of each stage and whether the instance was cold.

| Measure | Pass |
|---|---|
| Uncompressed function size | Under 400 MB |
| Warm retrieval and rerank, p50 of 20 calls | 400 ms or less |
| Cold request, total | Recorded. Above 10 s is a fail |
| Peak memory | Under 2 GB |

If rerank time alone fails, rerank 15 cards instead of 25 and measure the recall cost. If size or cold start fails, the web client stays on Vercel and the API moves to a small always-on host, as `SPEC.md` already says.

Unknowns that this deploy answers: how Vercel's Python build picks up dependencies from a `uv` project, and the installed size of `onnxruntime`.

## CI (GitHub Actions)

On every PR and on pushes to `main`:

1. Check out, then unlock git-crypt with the key from a repository secret (`GIT_CRYPT_KEY`, base64).
2. `uv sync`, with the model directory cached between runs.
3. Start a `pgvector/pgvector:pg17` service container.
4. `pytest`, then ingest, then `eval_retrieval.py`.
5. Fail when recall@5 or outcome accuracy on the test split falls below a floor. The floors are set two points under the first measured values.

Logs must not print card bodies from `lore/truth/` or the contents of `case.yaml`.

## Order of work

1. `pyproject.toml`, the Neon project and both branches, the schema.
2. Parsers, consistency checks, tests.
3. Model download script, ingestion.
4. `search()`.
5. `rerank()` and `decide()`.
6. Throwaway deploy and the hosting decision.
7. Eval script, threshold tuning, results files.
8. Audit of the "not in the archive" questions.
9. CI.

## Needs the owner

- Approval to create the Neon project and the throwaway Vercel project in your accounts.
- Approval to add the git-crypt key as a GitHub repository secret.
- The hosting decision after step 6, if a measure fails.
