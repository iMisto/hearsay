---
name: molecularize-react
description: Use when starting a new React app or scaffolding its src/ layout, adding or moving a React component, deciding "where does this component go", splitting a large page or view component, adding Storybook stories, or when the user says molecularize, atomize, atomic design, atoms/molecules/organisms, component tiers, or "make the components reasonable in Storybook". Also use when reviewing a React change that adds components or puts state in one. Establishes and keeps the five-tier layout (atoms → molecules → organisms → screens → views) with pure components below views, one view-model hook per screen, a story per component, and the guards that make the layout stick across sessions. For reorganizing an app that already exists, use molecularize-react-retrofit. Not for hook internals (see headless-component), not for visual or styling decisions (see impeccable), not for non-React UIs.
---

# Molecularize React

Organize every React UI as five tiers of increasing composition. Everything
below **views** is a pure function of its props: no fetching, no
subscriptions, no state library, no state hooks. State lives in engines
(hooks, stores, machines) that views read and screens receive as props.
The payoff is that every piece renders in Storybook in every state it can be
in, so design and reasoning happen there instead of in a running app.

## The contract

| Tier | Folder | Is | May import | Must not |
|---|---|---|---|---|
| Atom | `src/atoms/` | One element, one visual concept (`Badge`, `Timestamp`, `IconButton`) | root utilities and types | other tiers, state, `children` layouts |
| Molecule | `src/molecules/` | A fixed arrangement of atoms (`ListRow`, `Toolbar`, `Toast`) | atoms | organisms and up, state |
| Organism | `src/organisms/` | Lists and layout: maps collections to molecules, or a shell with slots (`InboxList`, `AppShell`) | atoms, molecules | screens and up, state |
| Screen | `src/screens/` | A whole view as a function of **one model object**; every state is one set of props (`InboxScreen`) | atoms, molecules, organisms; **type-only** imports from `hooks/` | value imports from `hooks/` or `stores/`, any state hook |
| View | `src/views/` | Engine wired to screen: `<InboxScreen {...useInboxScreen()} />` | everything | markup beyond the one screen or a route switch |

Engines: `src/hooks/` holds one view-model hook per screen (`useXScreen()`
returns `XScreenModel`, and the hook module exports that type). `src/stores/`
(optional) holds stores or state machines, whatever the library. Root files
(`types.ts`, `api*.ts`, `time.ts`, `main.tsx`, `styles.css`) are importable by
every tier. `src/Anatomy.mdx` is the map and the first thing to read.

Import direction is one way: atoms ← molecules ← organisms ← screens ← views,
and hooks/stores ← views. Type-only imports may go anywhere because they carry
no behavior. Details and edge cases: `references/tiers.md`.

## Decide the tier in five questions

1. Does it render one element or one visual concept with no internal layout of other components? **Atom.**
2. Does it arrange a handful of atoms in a fixed shape, possibly with a `children` slot? **Molecule.**
3. Does it map a collection to molecules, or lay out slots for other tiers? **Organism.**
4. Does it show a whole view given one model object, including loading, empty, and error? **Screen.**
5. Does it call an engine hook or read a store? **View.** And it should be three lines. If it is more, the extra belongs in the screen or the hook.

If you cannot answer, write the screen story first. The states you need to
show tell you which pieces exist.

## Workflow A — start a new React app

1. Scaffold the app (Vite + React + TypeScript is assumed; adapt otherwise). Turn on `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes` so tier boundaries are typed honestly.
2. Create `src/atoms`, `src/molecules`, `src/organisms`, `src/screens`, `src/views`, `src/hooks`. Empty folders are fine; the names are the first layer of the convention.
3. Write `src/Anatomy.mdx` from `references/templates.md`. Fill the tier table with what exists; keep it current as the app grows.
4. Install Storybook for React + Vite with addon-docs, addon-a11y, and the Vitest addon so stories double as tests. Configure the preview from the template: global `autodocs`, `storySort` by tier, the app stylesheet imported, shared fixtures, and a decorator that builds fresh app state per story. If the app talks to an API, add MSW and serve the same fixtures from its handlers. See `references/storybook.md`.
5. Copy `scripts/check-tiers.mjs` into the repo and wire it into the test or check script. It fails the build on upward imports, state hooks below views, state-library imports below views, components without a stories file, and components outside any tier. This is the guard that outlives context. (Its `--legacy` and `--baseline` flags are for retrofits; a new app needs neither.)
6. Add the agent-instruction row and, if the harness supports auto-loaded rule files, the rule snippet from `references/stickiness.md`.
7. Build the first feature screen-first: write `XScreen` and its stories for loading, empty, error, and ready. Extract atoms and molecules as the story reveals them. Then write `useXScreen()` and the three-line `XView`.

## Workflow B — add or change a component

1. Pick the tier with the five questions. Put the file in that folder with a PascalCase name and one exported component.
2. Write the component and its `*.stories.tsx` together. Title stories `"<Tier>/<Name>"`. One story per meaningful prop state. Add a short `play` only where a prop's effect is not visible in the render (accessible names, callbacks, attributes).
3. Type optional props that callers forward as `prop?: T | undefined`, or `exactOptionalPropertyTypes` rejects `prop={maybe}`.
4. If the component needs state, stop. State goes into the engine; the component gets a prop; the screen story gets a new args case. A `useState` in a molecule is the first step back to a flat `components/` folder.
5. Run the tier check, the story tests, and typecheck. Update `Anatomy.mdx` if a tier gained a notable member or a new state-holding engine appeared.

## Workflow C — molecularize an existing app

Use the companion skill `molecularize-react-retrofit`. It owns the inventory,
the migration map, the strangler order, and the checker's `--legacy` and
`--baseline` ratchet. In short: engines first, fixtures, atoms outward, one
page at a time into screen + hook + view, stories for every tier, then the
map and guards.

## Rules agents drift on

- **"It's one small component, `components/` is fine."** Every flat folder started this way. The tier folder costs nothing and the check script fails on files outside tiers.
- **"This just needs a quick `useState`."** A pure component with local state cannot be shown in that state from Storybook args. Lift it to the view-model hook and pass it down; the component gets `value` and `onChange`.
- **"I'll add stories later."** Later is never. The story is how the next agent (or you after compaction) sees the component. Write it in the same change; the check script enforces it.
- **"The screen can fetch its own data."** Then no story can render its error state without a mock server. Screens take a model; views fetch.
- **"The hook should import the screen's props type."** Inverted. The engine exports the model type; the terminal depends on the engine, never the reverse.

## Make it stick

Directory names alone help recall, not enforcement. Layer them:
folder names → `Anatomy.mdx` as first-read → one row in the project's agent
instructions pointing at it → `check-tiers.mjs` (or ESLint boundaries) in the
check script → Storybook sidebar mirroring the tiers. Rationale, snippets,
and what each layer does and does not buy: `references/stickiness.md`.

## Verify

```bash
node scripts/check-tiers.mjs src          # tiers, boundaries, stories coverage
pnpm exec vitest run --project=storybook  # stories as tests (or the app's equivalent)
pnpm typecheck
```

## References

- `references/tiers.md` — tier definitions, import rules, prop typing, list items, styling API
- `references/storybook.md` — titles, autodocs, sort order, fixtures, fresh state, stories as tests
- `references/stickiness.md` — how the convention survives compaction and new sessions
- `references/templates.md` — skeletons for every tier, the hook, stories, `Anatomy.mdx`, preview, ESLint boundaries, agent-instruction row
- `scripts/check-tiers.mjs` — dependency-free structural check; `--legacy`, `--baseline`, `--write-baseline` for retrofits
- `../molecularize-react-retrofit/SKILL.md` — reorganizing an existing app into this shape
