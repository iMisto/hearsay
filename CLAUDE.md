# Hearsay

A noir detective game in the browser, built on permission-aware RAG. Read `SPEC.md` (the v1 spec, draft 4) before any work, and `CASE.md` (the approved case solution) before writing lore, NPC sheets or evals.

## Spoilers stay encrypted

`CASE.md`, `case.yaml`, everything under `lore/truth/`, `evals/adversarial.yaml` and everything under `evals/private/` are encrypted with git-crypt (see `.gitattributes`). The repo is public.

- Never put the culprit, the withheld truth, or which cards are evidence in any other file, commit message, PR, README or code comment.
- A new file that holds spoilers needs a `.gitattributes` line before its first commit. Check with `git-crypt status`.
- The key is outside the repo at `C:\Users\Issam\.hearsay\git-crypt.key`. CI will need it as a GitHub secret.
- Vercel's deploy-from-GitHub cannot decrypt, so deploys go through the Vercel CLI or CI.

## Decisions already made

- Claude only, through the Anthropic Python SDK, with native citations (`document` blocks with `citations: {enabled: true}`). No provider-agnostic layer.
- Hosting: Vercel Hobby (web client and the FastAPI function) and Neon Free (Postgres with pgvector). No Docker; develop against a Neon database.
- Embeddings run locally as ONNX with `onnxruntime` and `tokenizers` directly (`BAAI/bge-small-en-v1.5`). No PyTorch and no `fastembed`: the function is at Vercel's real size limit (about 250 MB, not the documented 500), so do not add a Python dependency without checking the build. There is no reranker: it was measured and removed (`SPEC.md`, "What the first measurements changed").
- Claude decides whether the cards answer a question. Code decides which cards it sees, routes deflections through a call that can only return a number, and uses fixed lines for refusals. Withheld cards reach no model call.
- Scope means "will tell", not "knows". Scope is enforced in the SQL `WHERE` clause, never in the prompt.
- The keyword leg is plain Postgres full-text search with OR-ed terms. Neon has no `pg_search`.
- The server holds all game state in sessions. The client never supplies history or evidence.

## State

- Done: spec, case solution, public repo (github.com/iMisto/hearsay), spoiler encryption.
- Drafted, waiting for the owner's review: `npcs.yaml`, `case.yaml`, 372 cards under `lore/` (79 case cards, 293 background), and `evals/golden.yaml` (105 questions).
- Set up for milestone 2 (plan in `MILESTONE-2.md`): `pyproject.toml` with `uv`; Neon project `hearsay` (`dry-heart-04530667`, aws-us-east-1, Postgres 17, pgvector enabled) with branches `main` and `dev`; Vercel project `hearsay` linked (region iad1, Git not connected, on purpose); GitHub secret `GIT_CRYPT_KEY` (base64 of the key).
- `.env` holds the `dev` branch's `DATABASE_URL` (pooled) and `DATABASE_URL_DIRECT`. The `main` branch's are in `C:\Users\Issam\.hearsay\neon-main.env`.
- Built for milestone 2: parsers and checks (`api/cards.py`, `api/checks.py`), retrieval (`api/search.py`), the turn logic (`api/generate.py`), ingestion and two evals under `scripts/`. The `dev` database holds all 372 cards. Results are in `evals/results/`.
- Milestone 2 is done and CI passes. The Vercel project's production URL still serves milestone 2's API (`/health` and `/bench` only), against the `dev` database. Deploy with `vercel deploy --prod` from the repository root; `.vercelignore` keeps the spoiler files out of the upload and must keep doing so.
- Milestone 3 is built (`MILESTONE-3.md`): the game routes in `api/app.py`, the streamed turn in `api/generate.py`, session tables in `api/db.py`, the adversarial set, the Opus judge (`scripts/judge.py`) and the README tables (`scripts/readme_tables.py`). Not deployed. The hand-check of 20 judged items (`evals/private/handcheck.md`) waits for the owner.
- Milestone 4 is built (`MILESTONE-4.md`): the web client in `web/` plays the whole game against a local API. Not deployed. Run it with `uv run uvicorn api.app:app --port 8787` from the root and `pnpm dev` from `web/` (port 8000 is taken on this machine).
- Ingestion (`scripts.ingest`) also creates the session tables and copies the solution from `case.yaml` into the database; rerun it after changing either.
- Known and open: Haiku still recites card sentences in about a third of answers; the scope ablation showed no measurable difference between the two variants; the inspector and the MCP server are not built. The per-IP limit and the daily spend cap are built (`api/app.py`), not yet deployed.
- `ANTHROPIC_API_KEY` is in `.env` (git-ignored). The owner sets it; never ask for it in chat, and never print it.

## Tools on the dev machine (Windows)

- `uv` with Python 3.12, Node 22, `git-crypt`, and the `gh`, `vercel` and `neonctl` CLIs, all logged in.
- Run Python through `uv`. There is no `python` on PATH.

## Working rules

- Commit and push only when the owner asks.
- Third-party art must be CC0 and logged in `CREDITS.md`.
- Facts about Vercel and Neon limits in `SPEC.md` were checked against their docs on 2026-11-27. The `fastembed` model name was checked against its docs on 2026-11-27.

@web/AGENTS.md

<!-- ui-guide:start -->
## UI work: read the guide first

The web client is in `web/`: paths written `src/...` below are `web/src/...`, and `pnpm` runs from `web/`. Before any interface work, find the row that matches the task, read that guide, and use the skills it names. The guides record decisions already made for this project and commands that were verified against it; follow them over your own defaults. If a guide turns out to be wrong or out of date, fix the guide in the same change.

| When the task is | Read first | Skills to use |
| --- | --- | --- |
| Adding a TanStack library, environment variables, deployment of the client | `docs/ui-guide/01-scaffold.md` | TanStack Intent: `pnpm exec intent list`, then `intent load` the matching skill |
| Colours, fonts, radii, shadows, motion values, dark mode, anything in `src/styles` | `docs/ui-guide/02-tokens-and-theme.md` | `oklch-skill`, `refactoring-ui-color`, `refactoring-ui-typography` |
| Adding, moving or splitting a component; choosing a component library; loaders and spinners | `docs/ui-guide/03-components.md` | `molecularize-react`, `ui-sdk`, `pick-ui-library` |
| The street (the Phaser scene) and how it talks to the panels; the notebook, inspector and accuse screens | `docs/ui-guide/03-components.md` | `molecularize-react` |
| Reorganising components that already exist into tiers | `docs/ui-guide/03-components.md` | `molecularize-react-retrofit` |
| Anything in the witness dialogue: thread, turns, composer, citations, the stream from the API | `docs/ui-guide/04-chat.md` | `molecularize-react`, `animate` for a filed card |
| Text that must fit, wrap, balance, truncate or be measured | `docs/ui-guide/05-text.md` | `refactoring-ui-typography` |
| Designing a new screen or feature | `docs/ui-guide/06-design-and-motion.md` | `refactoring-ui-workflow`, `refactoring-ui-layout`, `prototype` |
| A screen that looks crowded, flat or unfinished | `docs/ui-guide/06-design-and-motion.md` | `refactoring-ui-layout`, `refactoring-ui-typography`, `refactoring-ui-color`, `refactoring-ui-polish` |
| Hover, press and focus states; popovers and tooltips; drag and swipe | `docs/ui-guide/06-design-and-motion.md` | `emil-design-eng`, `gestures` |
| Adding or changing animation | `docs/ui-guide/06-design-and-motion.md` | `animate`, `choreograph`, `review-animations`, `animation-performance` |
| Checking UI work before calling it done | `docs/ui-guide/06-design-and-motion.md` | `break-ui`, `review-animations`, `mobile-native` for phone layouts |
| The end of a session where design choices were corrected | `docs/ui-guide/06-design-and-motion.md` | `learn-taste` (writes the rules to `DESIGN.md`) |

Always, for interface work:

- Design values come from `src/styles/tokens.css`. No raw colours, font names, radii, shadows or easings in components.
- Components go in a tier folder (`src/atoms`, `molecules`, `organisms`, `screens`, `views`). State stays in `src/hooks` and `src/stores`. Every component has a story.
- Dialogue parts come from shadcn/ui AI Elements, interactive behaviour from UI SDK, loaders from loading.dev. The street is Phaser, kept in `src/game` and mounted by the `useStreet` hook.
- The client never calls a model, holds no secrets, and shows only cards the session has earned. Story fixtures never quote the encrypted spoiler files.
- Read `DESIGN.md` if it exists. Look at the rendered result before saying the work is finished.
<!-- ui-guide:end -->
