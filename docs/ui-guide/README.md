# UI guide

How the Hearsay web client was scaffolded and how to keep building its interface. These files live in the project so every session starts from the same decisions instead of rediscovering them.

This is the guide from https://github.com/lmist/app-ui-guide, adapted to Hearsay on 2026-11-28. Where it differs from the original, the difference is a decision recorded in `web/AGENTS.md`. To compare against a newer upstream version, diff this folder with the upstream `ui-guide/` and keep the Hearsay sections.

Read the guide for the task in front of you; you do not need all six at once. Guides 01 to 04 have been worked through once (see "What was checked"). Use whichever matches the work.

| Guide | Read it when |
| --- | --- |
| [01-scaffold.md](01-scaffold.md) | Adding a TanStack library, an environment variable or a deployment setting, or rebuilding the scaffold |
| [02-tokens-and-theme.md](02-tokens-and-theme.md) | Setting up or changing colours, fonts, radii, shadows, motion values or dark mode |
| [03-components.md](03-components.md) | Adding, moving or splitting a component; deciding where a component comes from; adding a loader; anything about the Phaser scene's place in the app |
| [04-chat.md](04-chat.md) | Building or changing the witness dialogue: the thread, messages, the composer, citations |
| [05-text.md](05-text.md) | Text has to fit, wrap, balance, truncate or be measured before it renders |
| [06-design-and-motion.md](06-design-and-motion.md) | Designing a screen, reviewing how one looks, or adding animation |

`RESOLVER.md` holds the routing table that belongs in the project's `CLAUDE.md`. `templates/` holds the three files guides 02 and 03 copied into the app.

## Paths

The app is in `web/`. Every path the guides write as `src/...` is `web/src/...` from the repository root, and every `pnpm` command runs from `web/`. The skills are in `.claude/skills/` at the repository root.

## What the interface is

Hearsay is a noir detective game (`SPEC.md`). The client has two layers:

- **The street** is a Phaser 3 canvas: one city block, four locations, walking, sprites. It is mounted by one React component and owns nothing but the scene. If the cut list in `SPEC.md` is applied, it becomes a static scene where you click a witness.
- **Everything you read or type** is React, built by these guides: the dialogue with a witness (the "chat"), the case notebook, the retrieval inspector and the accuse screen.

The client never calls a model and never touches the database. It talks to the FastAPI service described in `SPEC.md`, and the server holds all game state.

| Screen | Opens with | Data from |
| --- | --- | --- |
| Dialogue | E near a witness | `POST /npcs/{id}/talk` (SSE) |
| Notebook | N | Cards earned through citations, which arrive in the `citations` event; `GET /notebook` after a reload |
| Inspector | Tab | The `meta` and `done` events of the last turn. Not built yet |
| Accuse | E at the precinct desk | `POST /accuse` |

## The stack in one paragraph

TanStack Start on React 19, built with Vite, with Biome for linting and formatting; pnpm throughout. There is no Prisma: the Python API owns the database. Tailwind CSS v4 styles everything through one tokens file. Components come from three places with separate jobs: shadcn/ui's AI Elements for the dialogue, UI SDK for interactive behaviour in components you build yourself, and loading.dev for every loading indicator. Components are organised in five tiers (atoms, molecules, organisms, screens, views) with state kept out of everything below views. Phaser 3 draws the street. Pretext measures text where CSS cannot.

## What was checked, and when

Guides 01 to 04 were run in this repository on 2026-11-28 on Windows, with TanStack CLI 0.72.16, shadcn 4.23.1, UI SDK 0.1.0-beta.17, Tailwind CSS 4, Biome 2.4.5, pnpm 11.25, Storybook 10.6.9 and Phaser 3.90.0. The result builds, passes `pnpm check`, and was played in a headless browser against the real service: walking, a cited answer, a deflection, the notebook, the accuse form.

Not done or not run here:

- Guide 05 (measuring text). Nothing needed it.
- Most of guide 06: the screens were looked at, but not put through `break-ui`, `review-animations` or `mobile-native`.
- Stories as tests (the Vitest addon).
- The inspector.
- A deploy of the client.

These libraries move quickly, and UI SDK is in beta. When a command here disagrees with what a tool prints today, trust the tool, fix the guide in the same change, and say so in your summary.
