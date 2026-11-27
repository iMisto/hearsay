# Hearsay

A noir detective game in the browser, built on permission-aware RAG. Read `SPEC.md` (the v1 spec, draft 3) before any work, and `CASE.md` (the approved case solution) before writing lore, NPC sheets or evals.

## Spoilers stay encrypted

`CASE.md`, `case.yaml` and everything under `lore/truth/` are encrypted with git-crypt (see `.gitattributes`). The repo is public.

- Never put the culprit, the withheld truth, or which cards are evidence in any other file, commit message, PR, README or code comment.
- A new file that holds spoilers needs a `.gitattributes` line before its first commit. Check with `git-crypt status`.
- The key is outside the repo at `C:\Users\Issam\.hearsay\git-crypt.key`. CI will need it as a GitHub secret.
- Vercel's deploy-from-GitHub cannot decrypt, so deploys go through the Vercel CLI or CI.

## Decisions already made

- Claude only, through the Anthropic Python SDK, with native citations (`document` blocks with `citations: {enabled: true}`). No provider-agnostic layer.
- Hosting: Vercel Hobby (web client and the FastAPI function) and Neon Free (Postgres with pgvector). No Docker; develop against a Neon database.
- Embeddings and reranker run locally as ONNX through `fastembed`. No PyTorch, because of Vercel's 500 MB Python bundle limit.
- Scope means "will tell", not "knows". Scope is enforced in the SQL `WHERE` clause, never in the prompt.
- The keyword leg is plain Postgres full-text search with OR-ed terms. Neon has no `pg_search`.
- The server holds all game state in sessions. The client never supplies history or evidence.

## State

- Done: spec, case solution, public repo (github.com/iMisto/hearsay), spoiler encryption.
- Drafted, waiting for the owner's review: `npcs.yaml`, `case.yaml`, 371 cards under `lore/` (79 case cards, 292 background), and `evals/golden.yaml` (105 questions).
- Next: milestone 2 in `SPEC.md` (parsers, retrieval, the throwaway Vercel deploy). The "not in the archive" golden questions must be run through retrieval once it exists.
- Not yet created: the Neon project, the Vercel project link, CI.
- `ANTHROPIC_API_KEY` is not set on the dev machine. It is needed from milestone 3. The owner sets it; never ask for it in chat.

## Tools on the dev machine (Windows)

- `uv` with Python 3.12, Node 22, `git-crypt`, and the `gh`, `vercel` and `neonctl` CLIs, all logged in.
- Run Python through `uv`. There is no `python` on PATH.

## Working rules

- Commit and push only when the owner asks.
- Third-party art must be CC0 and logged in `CREDITS.md`.
- Facts about Vercel and Neon limits in `SPEC.md` were checked against their docs on 2026-11-27. Model names for `fastembed` are candidates and still need checking.
