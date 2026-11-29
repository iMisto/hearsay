# 03. Components

Two questions come up with every component: where does it come from, and where does it go. This guide answers both, so the answers stay the same from one session to the next.

## Where a component comes from

Three sources, each with one job. Choosing by job keeps the app from ending up with three kinds of button.

| You need | Use | Why |
| --- | --- | --- |
| The street: the block, walking, sprites, the "press E" prompt | **Phaser 3** (see "The street" below) | It is a game scene, not a document |
| Anything in the witness dialogue: thread, messages, bubbles, composer, citations | shadcn/ui **AI Elements** (guide 04) | They already solve the hard parts of a streaming chat, such as holding scroll position while a reply grows |
| An interactive component of your own: menu, dialog, popover, select, tabs, combobox, toggle, anything with keyboard handling, focus or dismissal | **UI SDK** | It supplies the behaviour and the ARIA; you supply the look from tokens |
| A spinner, a progress indicator, a "thinking" indicator | **loading.dev** | One family of indicators for the whole app |
| Something static: a badge, a card, a layout | Plain elements with token utilities | No library needed |

shadcn components other than the chat parts arrive as dependencies of the chat parts (a button, an input, a tooltip, a dropdown). Use those where the chat uses them. Outside the chat, build on UI SDK, so there is one behaviour layer to learn and maintain.

If you need something none of these cover (a toast, a drawer, a chart), use the `pick-ui-library` skill instead of writing your own or picking a package from memory. The choices in this guide win where the two disagree.

## The street

Phaser 3.90.0 is installed and pinned exactly in `web/package.json` (`SPEC.md` asks for that). This section was built and run on 2026-11-28.

- `src/hooks/useStreet.ts` owns the game: it creates it in an effect, pauses it while a panel is open, and destroys it on unmount. The organism `src/organisms/Street.tsx` only renders the `<div>` the canvas goes in and takes the ref from the hook. The effect cannot live in the organism: the tier check fails on an effect below views.
- The game's internals are its own: the scene, sprites and input live in `src/game/`, outside the tiers, as plain TypeScript with no React in it. `src/game/types.ts` is the whole contract (`mountStreet`, three callbacks, `setPaused`, `setTalkingTo`, `destroy`); `src/game/block.ts` is the map as data.
- Phaser needs a window. `useStreet` loads `src/game/street.ts` with a dynamic `import()`, so the server render never sees it. Inside, the import is `import * as Phaser from "phaser"`; the default import fails in Vite.
- The street and the panels talk in one direction each. The scene reports events through callbacks (`onApproach(id)`, `onTalk(id)`, `onEnter(location)`). The hook tells the scene what it needs to know (`setPaused`, `setTalkingTo`). The scene never reads a store and never fetches. The precinct desk is approached and used like a witness, with the id `DESK`.
- While any panel is open, the scene is paused and ignores keys, or the witness walks away while you type "where was he". The scene listens on `window` and skips events from inputs, so it never captures a key.
- The canvas draws no interface. The "E" prompt, the location name and the notebook button are React (`Hud`), over the canvas.
- The canvas is not reachable by keyboard or screen reader, so `Hud` carries a visually hidden list of "Talk to ..." buttons that appears on focus.
- Art is CC0 and logged in `CREDITS.md`.
- The story for `Street` mounts the real scene paused, with the fixture witnesses. Its game logic was checked in a throwaway harness, not in Storybook.

If the cut list in `SPEC.md` removes walking, `Street` becomes plain React: a picture of the block with a button on each witness. The props stay the same.

## Hearsay's screens

| Screen | Model comes from | Notes |
| --- | --- | --- |
| `DialogueScreen` | `useDialogueScreen()` | Guide 04 |
| `NotebookScreen` | `useNotebookScreen()` | Entries grouped by witness; each opens its card. Only earned cards exist for the client |
| `InspectorScreen` | `useInspectorScreen()` | The last turn's scope tags, candidates with keyword and vector ranks, the count of cards scope hid, the outcome, which steps ran (retry, routing) and stage timings. Tabular numbers, no charts needed |
| `AccuseScreen` | `useAccuseScreen()` | One suspect, up to three notebook entries, then the verdict |

All of them are panels over the street, not routes, and not views: `GameScreen` renders them, and `useGameScreen()` composes their hooks into one model (`src/Anatomy.mdx`). Each sits in the `Panel` organism, a UI SDK dialog. The inspector is not built yet.

## Set up shadcn/ui

This was done on 2026-11-28; the steps are kept for reference.

`shadcn init` asks questions and cannot run without an interactive terminal, so set it up by hand. This produces the same result.

1. Copy `templates/components.json` to the project root. It selects the Base UI variant, the neutral base colour, CSS variables and `src/styles.css`.
2. Install the base dependencies and add the helper every component imports:

   ```bash
   pnpm add @base-ui/react class-variance-authority cn lucide-react shadcn tw-animate-css
   mkdir -p src/lib && echo 'export { cn } from "cn"' > src/lib/utils.ts
   ```

3. Add components with `pnpm dlx shadcn@latest add <names> -y`. They land in `src/components/ui`.

`add` does not touch `src/styles.css`, which is what you want: the theme comes from the tokens file. Treat `src/components/ui` as vendored code. Restyle through tokens first, edit a file there only when tokens cannot express the change, and keep those edits small so the component can be re-added later.

When a tooltip is added, wrap the app once in `TooltipProvider` (in the root route's document shell).

## Set up UI SDK

The packages and the stylesheet import were handled in guide 02. Two more steps were done on 2026-11-28:

1. Its skill was installed from the repository root: `npx skills@latest add vercel-labs/ui --skill ui-sdk -a claude-code -y`
2. This note is in `web/AGENTS.md`:

   > Before using UI SDK, follow the ui-sdk skill if it is installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.

Those docs ship inside the package and always match the installed version, so read them instead of relying on memory; the library is in beta and its API still changes. Components are imported one entry at a time (`@ui-sdk/react/button`, `@ui-sdk/react/dialog`); there is no root import. They are unstyled apart from the default look in `web.css`; style them with token utilities, using the `data-slot` and state attributes the docs list.

## Loaders

```bash
pnpm add loading-dev
```

```tsx
import { Arc } from "loading-dev"

<Arc size={16} />
```

Every indicator takes `size`, `color` and `duration`, and all of them respect reduced motion. The full list is at `https://loading.dev/llms.txt`, and each one has its own page of props at `https://loading.dev/spinners/<name>/markdown`.

`loading-dev` is installed. Pick the indicators once and write the choice into `DESIGN.md`: one for ordinary waiting (a button that is submitting, a panel that is loading) and one for a witness about to speak (guide 04). Using a different spinner in each place looks accidental. Wrap each choice in an atom (`Spinner`, `ThinkingIndicator`) so the rest of the app never imports from `loading-dev` directly and a change of mind is a one-line edit. Take the colour from a token.

Prefer no indicator at all for anything that finishes in a fraction of a second, and a skeleton shaped like the content for a first page load.

## Where a component goes

Follow the `molecularize-react` skill. In short, there are five tiers, and everything below views is a pure function of its props:

| Tier | Folder | Is |
| --- | --- | --- |
| Atom | `src/atoms` | One element, one visual concept |
| Molecule | `src/molecules` | A fixed arrangement of atoms |
| Organism | `src/organisms` | A list or a layout with slots |
| Screen | `src/screens` | A whole view as a function of one model object, including its loading, empty and error states |
| View | `src/views` | The engine wired to the screen: `<InboxScreen {...useInboxScreen()} />` |

State lives in `src/hooks` (one view-model hook per screen) and `src/stores`. Every component has a story beside it. The skill has the full contract, the five questions for choosing a tier, and the checker script.

### How the tiers fit TanStack Start

The skill assumes a plain Vite app. These additions make it fit this stack.

- **Route files stay thin.** A file in `src/routes` declares the route, its loader, its search-param validation and its head, and sets `component` to a view from `src/views`. Markup does not go in route files.
- **Data fetching belongs to the engine.** TanStack Query, the dialogue's SSE stream, TanStack Form and TanStack Store are all state. The functions that call the FastAPI service live in `src/api.ts`. They are called in `src/hooks` and `src/stores`, never in a screen or below. The checker only knows some state libraries by name, so hold to the rule even where the checker would not catch it.
- **Vendored and library components are outside the tiers.** `src/components/ui` (shadcn) and UI SDK components behave like packages: an atom or molecule may import them, and their internal state (a menu being open) is theirs to keep. They do not need stories of their own. Your components that wrap them do.
- **UI SDK primitives you define** with `definePrimitive` go in `src/primitives`. The components made from them with `createParts` are atoms or molecules.
- **`src/router.tsx` trips the checker.** `check-tiers.mjs` reports any `.tsx` file directly under `src` as a component outside a tier, and exempts only `main.tsx`. The copy in `web/scripts/check-tiers.mjs` also exempts `router.tsx`, and `pnpm check` runs it. Keep `src/game/` free of `.tsx` files so the checker has nothing to say about it.
- **Storybook 10 is installed** (`pnpm storybook`), by hand: `storybook`, `@storybook/react-vite`, `@storybook/addon-docs`, `@storybook/addon-a11y`. It cannot load the app's Vite config (TanStack Start and Nitro), so `.storybook/main.ts` points the builder at `.storybook/vite.config.ts`, which has only Tailwind and React. The preview imports `src/styles.css` and puts `dark` on `<html>`. The Vitest addon is not installed, so stories are not run as tests.
- **Story data is in `.storybook/fixtures.ts`,** including a scripted server (`scriptedServer`) with the same functions as `src/api.ts`. `createGame(api)` takes it, so the view story plays a turn with no network.

Build each feature screen first: write the screen and its stories for loading, empty, error and ready, pull out atoms and molecules as the stories show the need for them, then write the hook and the three-line view.
