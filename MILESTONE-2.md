# Milestone 2: retrieval and the turn

Status: draft 2, 2026-11-28. Draft 1 planned a reranker and a decision made in code. Both were built, measured and replaced; `SPEC.md` ("What the first measurements changed") has the reasons. This document says what is built, what the numbers are, and what is left.

## Done when

| # | Item | State |
|---|---|---|
| 1 | `uv run python -m scripts.ingest` loads all 371 cards from the three source formats | Done |
| 2 | `search()` returns scoped hybrid results | Done |
| 3 | The turn logic ends each turn as ANSWER, DEFLECT or REFUSE | Done, as a function. Streaming and the HTTP route are milestone 3 |
| 4 | One command produces the retrieval table with no API key | Done |
| 5 | The 20 "not in the archive" questions are checked against the full archive by hand | Done: none is answered by a card |
| 6 | A throwaway Vercel deploy has measured bundle size and cold start, and the hosting decision is made | Done: the API stays on Vercel. One project or two is still open |
| 7 | CI runs the tests, the checks and the retrieval eval on every PR | Written, not yet run: it needs a push |

## What is built

```
api/
  cards.py       Card record, the three parsers, load_archive(), load_npcs()
  checks.py      consistency checks over the archive, the sheets, the case and the golden set
  db.py          connection, schema, .env loading
  models.py      the embedding model, run with onnxruntime directly, loaded once
  app.py         FastAPI app: /health and /bench
  search.py      search(), deflect_candidates()
  generate.py    take_turn(): answer, retry, route, line
  tuned.json     settings chosen by the eval (the query prefix)
scripts/
  fetch_models.py   downloads the embedding model into models/ (git-ignored)
  ingest.py         archive -> database; refuses to run if a check fails
  eval_retrieval.py retrieval table; --check fails under the floor in evals/floors.json
  eval_decision.py  outcome accuracy per answering model; needs the API key
  audit_refuse.py   top hits for each "not in the archive" question, for reading by hand
main.py          entrypoint for Vercel
vercel.json, .vercelignore, .github/workflows/ci.yml
tests/           parsers, the archive checks, routing candidates
evals/results/   retrieval.json, decision_<model>.json, reranker_ablation.json
```

Notes on the parts that are easy to get wrong:

- **Header line.** Each parser builds one from type, source and date, with the weekday computed from the date: `Police blotter, 9th Precinct, Tuesday 14 October 1947, entry 4466, Ptl. Tully`. The header and the body are what is embedded and indexed.
- **Checks never print card text.** CI logs are public and some cards are spoilers, so messages name card ids only.
- **Scope filter.** In scope is `scope && holds`; out of scope is the negation, which includes the withheld cards because their scope is empty. The filter is inside both search legs, before ranking.
- **OR query.** `plainto_tsquery` cleans the question, and its `&` operators are replaced with `|`.
- **The pooler.** Connections set `prepare_threshold=None`, because Neon's pooler runs in transaction mode and cannot keep prepared statements.
- **Vectors** are passed as a text literal cast to `vector`, so there is no adapter package.
- **`take_turn()` takes a `retrieve(query, in_scope)` function,** not a connection. The caller binds the NPC's scope tags, so nothing in the turn logic can widen them.

## Numbers so far

Retrieval, ANSWER rows, test split (38 questions), measured from the dev machine against Neon:

| Variant | recall@10 | MRR | p50 |
|---|---|---|---|
| Vector only | 0.79 | 0.45 | 134 ms |
| Keyword only | 0.45 | 0.18 | 129 ms |
| Hybrid (shipped) | 0.84 | 0.36 | 134 ms |

Outcome accuracy, all 105 questions:

| Answering model | All | Test (73) | Dev (32) |
|---|---|---|---|
| `claude-haiku-5-5` | 0.94 | 0.93 | 0.97 |
| `claude-sonnet-5-5` | 0.91 | 0.89 | 0.97 |

The gap between the two models is three questions, which is inside the noise of one run. Most of the remaining errors are in the router, which is Haiku in both rows.

With Haiku: 49 of 52 correct answers cited an expected card, and all 21 deflections named an accepted contact. 49 of the 105 turns needed the second search.

What these numbers do not show:

- **Faithfulness is not measured yet.** Whether a reply states only what its cards say is a judged eval in milestone 3. The first run showed generated refusals inventing facts, which is why refusals are now fixed lines.
- **The test split is no longer unseen.** Its failures were read while the pipeline was redesigned. Nothing in the decision is fitted to the golden set, but the numbers are a description of this set, not a prediction for new questions.
- **Latency of the full turn is not measured.** The eval runs the steps one after another.
- **Cost.** One full run is about 600,000 input tokens and 28,000 output tokens on Haiku, which is far above the first estimate of 2,500 input tokens a turn, because half the turns make extra calls.

## Things tried that did not help

Each was measured on the dev split only.

- Four small rerankers, with a finer threshold and with a relative rule. Best outcome accuracy 0.72.
- Adding the witness's name to the reranker query. It made every "who is" question match the witness's own bio.
- Six embedding models from 384 to 1024 dimensions. All found 13 or 14 of the 16 dev answers.
- Using a rewritten query for the first search. 10 of 16, against 14 for the plain question. It is kept only for the retry.

## Audit of the "not in the archive" questions

`scripts/audit_refuse.py` prints the three best unscoped hits for each of the 20 questions. They were read by hand on 2026-11-28. No card answers any of them, so the group stands as written. The nearest misses are what they were meant to be: the card saying Creel is in Chicago for "what is his address in Chicago", and Rosie's bio for "what was her name before she married".

## Throwaway deploy

Deployed to the Vercel project `hearsay` on 2026-11-28, with the `dev` database.

| Measure | Pass mark | Result |
|---|---|---|
| Function size | Fits | 250 MB, deployed. The first attempt, at 401 MB with `fastembed`, was rejected |
| The model loads from the read-only bundle | Loads, writes nothing | Yes |
| Cold request | Under 10 s | 1.8 s from the client; 1.3 s in the function, of which 1.2 s is loading the model |
| Warm retrieval, p50 of 20 calls | 200 ms or less | 57 ms: embedding 14, connecting 30, in-scope search 11, out-of-scope search 3 |

What it took:

- **Vercel's real limit is lower than its docs say.** The build log reported a 225 MB cap after "optimizing dependencies", against a documented 500 MB. `fastembed` and its dependencies were replaced by direct `onnxruntime` and `tokenizers` calls. The vectors are identical to `fastembed`'s (largest difference 0.0 over 61 texts).
- **The framework has to be named.** With no `vercel.json`, the preset was "Other" and every route returned 404. `"framework": "fastapi"` fixed it. The entrypoint is the root `main.py`.
- **The build script works.** `[tool.vercel.scripts] build` downloads the model during the build, from a pinned revision.
- **`.vercelignore` matters.** The Vercel CLI uploads the working tree, where the spoiler files are decrypted. The ignore file keeps them, the lore and the web client out.

Not measured:

- A cold request with the database asleep as well.
- Whether the web client can live in the same Vercel project.
- Memory. The function ran, which puts it under 2 GB, and nothing more precise was read.

The deployment is live at the project's production URL and serves only `/health` and `/bench`. `/bench` returns timings and counts, never card text.

## CI

`.github/workflows/ci.yml` has two jobs, on every PR and on pushes to `main`:

- **api:** unlock git-crypt with the `GIT_CRYPT_KEY` secret, `uv sync`, fetch the model (cached), start a `pgvector/pgvector:pg17` service container, then `pytest`, `scripts.ingest` and `scripts.eval_retrieval --check`.
- **web:** `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm check` in `web/`.

It has not run yet, because it is not pushed. Two things to watch on the first run: the recall floor (0.79, two questions under the measured 0.84, in case Linux ranks a tie differently), and the action versions, which were written from memory.

The decision eval is not in CI, because it needs the API key and costs money on every run. Pull requests from forks cannot unlock the case files, so the api job fails for them by design.

## Needs the owner

- A new API key when this work is done, as planned, since the current one was pasted in chat.
- Whether the web client gets a second Vercel project, when that is tried.
- A commit and push, so that CI can run for the first time.
