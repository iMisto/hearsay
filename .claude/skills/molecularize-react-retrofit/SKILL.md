---
name: molecularize-react-retrofit
description: Use when an existing React app must be reorganized into the atoms → molecules → organisms → screens → views layout. Trigger on "reorganize/restructure the components", "our components folder is a mess", "split this page component", "move state out of the components", "make the existing UI storybook-able", "migrate to atomic design", "molecularize the app", or any request to fit an already-built React UI to that shape without changing behavior. Covers the inventory, the migration map, the strangler order (engines, atoms outward, then page by page), keeping existing tests and stories green, consolidating fixtures, and a baseline ratchet so a large app can adopt the layout in slices. Hands off to molecularize-react for the tier contract and for brand-new apps.
---

# Molecularize an existing React app

You are changing where code lives and what owns state, not what the user
sees. The tier contract, story conventions, and templates are in the
`molecularize-react` skill (`../molecularize-react/SKILL.md` and its
`references/`). Read `references/tiers.md` there first if you do not have it
in context. This skill is the migration procedure.

## Outcome

- Every component in `src/atoms|molecules|organisms|screens|views`, nothing
  in a flat `components/` folder.
- Every page component split into `XScreen` (props), `useXScreen()` (engine,
  exports `XScreenModel`), and a three-line `XView`.
- Every component has a sibling stories file; screens have one story per state.
- `check-tiers.mjs` passes with no `--legacy` and no baseline.
- Existing tests and stories still pass; behavior unchanged except small,
  listed accessibility touches.

## 0. Do not start by moving files

The failure mode of this task is a half-moved tree with two conventions. Do
the inventory and the map first, agree the sequencing, then move in slices
that each leave the app green.

## 1. Inventory

Read every component, hook, provider, route, and the stylesheet or style
recipes. Then run the checker in report mode to get numbers:

```bash
node <skill>/scripts/check-tiers.mjs src --legacy components,pages --write-baseline .tiers-baseline.json
```

Record, in a scratch note or the tracking issue:

| Question | Where to look | Why it matters |
|---|---|---|
| Where is state? (`useState` in components, contexts, a store library, `useEffect` + fetch) | grep for `useState\|useEffect\|useContext\|createContext\|fetch(` | Decides how much goes into engines |
| What styles the atoms? (classes, CSS modules, Tailwind, styled-components) | the stylesheet, `className=` | The atom moves with its selector or recipe |
| What tests exist? (RTL, Cypress, stories) | `*.test.tsx`, `.storybook/` | These are the regression net; they must keep passing |
| How are routes chosen? | router config, `App` | Route components become views; the switch stays in `App` |
| Where are mocks? | MSW handlers, test fixtures, inline story data | They consolidate into one fixtures file |

## 2. Migration map

For every existing component, one row: current path → target tier → target
name → what it must give up (state, fetching, layout of siblings) → blocked
by. Use the five questions from `molecularize-react`. A large component maps
to several rows. Write the map before touching code; it is what you and the
user reason about. Template in `references/migration-map.md`; common legacy
shapes and their targets in `references/legacy-shapes.md`.

Mark tangled components `legacy: keep for now` rather than forcing a bad
tier. They stay in the `--legacy` folder, the checker counts imports into
them, and the count is the progress bar.

## 3. Sequence — the strangler order

Each step: typecheck, run the existing tests and stories, run the checker
with `--baseline`, then commit if the user allows commits. Never leave a step
with the app broken.

1. **Engines first.** `git mv` hooks into `src/hooks/`, contexts and stores
   into `src/stores/`, fix relative imports. No behavior change. If the app
   has module-level singletons, wrap them in a `createStores()` and a provider
   now so stories can get fresh state later.
2. **Fixtures.** Create `.storybook/fixtures.ts` with named domain objects and
   a fixed clock; make existing mock handlers and inline story data import
   from it.
3. **Atoms outward.** From the stylesheet and the JSX, extract atoms with the
   exact existing class names or recipes. Then molecules from atoms, then
   organisms. Do not change markup. Story each as you go. Old components may
   temporarily import the new atoms; the reverse is a checker failure.
4. **One page at a time.** For each page or route component:
   - Move every hook call, subscription, derived value, and callback into
     `hooks/useXScreen.ts`; export `XScreenModel`.
   - Rebuild the JSX as `screens/XScreen.tsx` from the new tiers, taking
     `XScreenModel`. Side effects that ran during render move into the engine.
   - `views/XView.tsx` = `<XScreen {...useXScreen()} />`. Point the route at
     it. Delete the old page component in the same slice once its stories pass.
   - Small connected helpers (a status dot with its own hook, a hint reading a
     store) become pure molecules; their data joins the screen model.
5. **Stories for every tier.** Explicit tier titles, `autodocs` on globally,
   views opt out, `storySort` by tier. Screens: every engine state as args.
6. **Map and guards.** Write `src/Anatomy.mdx`, add the agent-instructions
   row and rule file, wire the checker into the check script. Delete the
   baseline file and the `--legacy` flag when the count reaches zero.

## 4. Scope control

- **No redesign.** "While we're here" is a separate change. Class names and
  markup stay; the only allowed drift is small accessibility attributes
  (`aria-pressed`, `aria-current`, a `role` that makes an existing label
  valid), listed in the summary.
- **No behavior change** in engines. Move logic; do not fix it. File bugs you
  find with a `discovered-from` link and keep moving.
- **No two conventions at the end.** A component either has a tier or is in
  the legacy list with a reason. The checker enforces the first; the map
  records the second.
- **Stories in the same slice** as the component. "Follow-up" stories are the
  ones that never get written.

## 5. Rationalizations to refuse

- *"This page is too tangled, I'll leave it as is."* Put it in the legacy
  list with a one-line reason and a tracked issue. Leaving it silently is how
  the second convention survives.
- *"The old and new component can coexist for a while."* Coexistence past the
  slice means two sources of truth. Delete the old one when the new one's
  stories pass.
- *"I'll skip stories for the atoms, they're trivial."* Trivial atoms are the
  ones that get re-invented three times under different names. The story is
  the catalog entry.
- *"The useState is just for hover."* Hover state that never needs to be
  shown from args can stay CSS. Anything a story must show goes to the engine.

## 6. Verify and report

```bash
pnpm typecheck
<existing test command>                     # the regression net, unchanged
pnpm exec vitest run --project=storybook    # or the app's story test command
node <skill>/scripts/check-tiers.mjs src    # no --legacy, no --baseline: must be clean
pnpm build                                  # fixtures must not appear in the bundle
```

Report before/after: components in tiers, components in legacy, story files,
checker problem count, test counts. Name the deliberate accessibility touches.
Say what is in the legacy list and why.

## References

- `references/migration-map.md` — the inventory and map template, with an example
- `references/legacy-shapes.md` — common pre-existing patterns and where each goes
- `../molecularize-react/references/tiers.md`, `storybook.md`, `templates.md` — the contract and skeletons
- `../molecularize-react/scripts/check-tiers.mjs` — the checker, with `--legacy`, `--baseline`, `--write-baseline`
