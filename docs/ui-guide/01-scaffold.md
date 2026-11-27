# 01. Scaffold the app

The app in `web/` was scaffolded with this guide on 2026-11-28. Read it to see how that was done, to rebuild it, or when adding a TanStack library, an environment variable or a deployment setting.

## Before you run anything

Check `node -v` (22 or newer) and `pnpm -v`. Run every command in this guide from `web/`.

## How the scaffold was made

The CLI creates a new folder named after the app, and it must not be pointed at a folder that already has files in it: `--target-dir .` waits forever on a prompt you cannot see and writes nothing. So the command was run in a scratch folder outside the repository, and the generated `web/` folder was copied in without `node_modules` and `.output`, followed by `pnpm install`. Never use `--force`; it overwrites files without asking.

```bash
npx @tanstack/cli@latest create web --agent --package-manager pnpm --toolchain biome --deployment vercel --add-ons tanstack-query --no-examples --no-git
```

Why these flags:

- `--toolchain biome`: without it the app has no linter or formatter at all.
- `--no-examples`: the example pages bring a themed starter (a teal palette in hex, Fraunces and Manrope loaded from Google Fonts, a header, footer and theme toggle) that fights the tokens file in guide 02.
- No `--tailwind`: the CLI marks it deprecated; Tailwind is always on.
- No `prisma` add-on, unlike the upstream guide. The Python API owns the database (`SPEC.md`). The client must not hold a second schema or a database URL.
- `--no-git`: the repository already exists.

The app lives in `web/` and not in the repository root, unlike the upstream guide, because the root is the Python project.

## What the scaffold leaves unfinished

**TanStack Intent.** Done on 2026-11-28 with the unattended `--map` form, plus `pnpm add -D @tanstack/intent`, without which `pnpm exec intent` is not found. The CLI's own Intent step fails when there is no interactive terminal. Intent is how you find the skills each installed TanStack package ships. To choose skill sources by hand instead, run from a real terminal:

```bash
pnpm dlx @tanstack/intent@latest install   # asks which skill sources to allow
pnpm dlx @tanstack/intent@latest list
```

In Claude Code the owner can type `! cd web && pnpm dlx @tanstack/intent@latest install`. `pnpm dlx @tanstack/intent@latest install --map` works unattended and writes every mapping into `AGENTS.md`; use it only if they prefer not to choose.

Before changing anything that touches a TanStack library, run `pnpm exec intent list`, then `pnpm exec intent load <package>#<skill>` for the matching skill, and follow it. These skills are versioned with the installed packages, so they are more current than anything you remember.

**Formatting.** The generated files do not pass the generated Biome config. `pnpm exec biome check --write` was run once so later diffs show only real changes.

**A pnpm warning.** `The "pnpm" field in package.json is no longer read` is harmless; the same settings are already in `pnpm-workspace.yaml`.

**A Biome notice.** `The configuration schema version does not match the CLI version` is informational. `biome migrate` clears it.

## Check it

```bash
pnpm build
pnpm check     # Biome, then scripts/check-tiers.mjs
```

Both should pass before and after any change.

## Agent instructions

Project context for the whole repository is in the root `CLAUDE.md`. Context for the client is in `web/AGENTS.md`, which the root `CLAUDE.md` imports with `@web/AGENTS.md`, followed by the routing table from `RESOLVER.md`.

Keep these true in `web/AGENTS.md` as the client changes:

- the exact scaffold command and CLI version, and the Intent commands that were run
- the stack
- environment variables and where each is set (table below)
- that UI work starts from `docs/ui-guide/README.md`
- decisions made along the way, with the reason for each
- known problems and what comes next

## Environment variables

| Variable | Needed for | Where it lives |
| --- | --- | --- |
| The base URL of the FastAPI service (name it when the first call is written) | Every request the client makes | `web/.env.local` for development; the Vercel project's environment settings for deploys |

The client holds no secrets. `ANTHROPIC_API_KEY` and `DATABASE_URL` belong to the Python API and must never appear in `web/`, with or without a `VITE_` prefix. Anything with a `VITE_` prefix ships to the browser.

`.env.local` is gitignored. When the first variable is added, keep a `web/.env.example` listing the names without values. The root `.gitignore` ignores `.env.*`, so the example file needs an exception line there.

## Deploying to Vercel

Not decided, and not run. The scaffold writes `web/vercel.json` and builds through Nitro. The existing Vercel project `hearsay` is linked at the repository root for the Python function, and a project has one root directory, so the client and the API cannot both deploy from it as laid out. The likely answer is two Vercel projects, one rooted at `web/`. Settle it at the throwaway deploy in `MILESTONE-2.md`, and ask the owner before creating a project.

Two constraints from the root `CLAUDE.md` apply: deploys go through the Vercel CLI or CI, never Vercel's Git integration, and the API must allow the client's origin if the two end up on different hosts.

## TanStack libraries and their jobs

The scaffold installs Start, Router and Query. Add each of the others when its job first comes up, using `pnpm add` and that library's Intent skill. Record each one in `web/AGENTS.md` when it lands.

| Library | Package | Its job here |
| --- | --- | --- |
| Start, Router | scaffolded | Framework, file routes in `src/routes` |
| Query | scaffolded | Server data from the FastAPI service (the witness list, a notebook card, the verdict), read inside view-model hooks |
| Hotkeys | `@tanstack/react-hotkeys` | The game's keys outside the canvas: N for the notebook, Tab for the inspector, Escape to close, focus the composer |
| Store | `@tanstack/react-store` | State shared between the street and the panels: the session id, which witness is in conversation, which panel is open |
| Form | `@tanstack/react-form` | The accuse screen: one suspect and three notebook entries |
| Pacer | `@tanstack/react-pacer` | Only if something needs debouncing. Nothing does yet |
| AI | `@tanstack/ai` | Not used. The client does not call a model; dialogue streams from the FastAPI service (guide 04) |
| Table, Virtual, DB | | Not needed. The notebook holds tens of cards |
| Intent, CLI | run with `pnpm dlx` / `npx` | Skill discovery; scaffolding and add-ons |

The CLI can also add some of these (`npx @tanstack/cli@latest add <id>`, with ids from `create --list-add-ons`). It may generate demo files, so read the diff and delete what you do not need.
