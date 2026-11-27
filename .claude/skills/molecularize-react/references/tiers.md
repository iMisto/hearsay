# Tiers in detail

## Atoms — `src/atoms/`

One element or one visual concept. Props in, markup out. Typical atoms: a
badge, a relative timestamp, a truncating title that becomes a link when it has
an `href`, a pill toggle, a text-only inline action, a status dot, a warning
line, a centered placeholder, an error panel.

- No imports from other tiers. Root utilities (`time.ts`, `types.ts`) are fine.
- No `children` layouts. A `children: ReactNode` for text content is fine
  (`<Warning>{message}</Warning>`); arranging several children is a molecule.
- One class name or token set per atom. The atom is the styling API for that
  concept; nothing else should use its selector directly.
- Sensible defaults for optional variants (`priority = "normal"`).

## Molecules — `src/molecules/`

A fixed arrangement of atoms. Typical molecules: a page header (mark + title +
subtitle + trailing slot), a filter bar of pill toggles, a list row (dot +
title + time + body), a labelled section with a heading, count, hint, and
`<ul>`, a toast with two inline actions, a footer.

- Import atoms only. A molecule importing another molecule is a smell; usually
  one of them is an atom or the pair is an organism.
- Controlled, never stateful. A filter bar takes `active` and `onSelect`; it
  does not remember the selection.
- Mapping a small fixed list to atoms (`filters.map(...)`) is fine. An inline
  `onClick={() => onSelect(id)}` that adapts a callback to an item is fine.
  An inline handler that decides anything is not.

## Organisms — `src/organisms/`

Lists and layout. Typical organisms: a list body that maps groups to labelled
sections and rows, a grouped page body, the app shell (drag region + nav +
content slot).

- Import atoms and molecules.
- Report whole domain objects in callbacks (`onAct(row)`), not ids the engine
  would have to look up again.
- Render nothing when given nothing; the screen owns the words for empty.

## Screens — `src/screens/`

A whole view as a function of one model object. The model is the contract
between engine and terminal, and **the engine exports it**:

```ts
// hooks/useInboxScreen.ts
export interface InboxScreenModel { state: ...; filter: ...; onFilter: ...; onRefresh: ... }
export function useInboxScreen(): InboxScreenModel { ... }

// screens/InboxScreen.tsx
import type { InboxScreenModel } from "../hooks/useInboxScreen.ts"   // type-only: allowed
export function InboxScreen(props: InboxScreenModel) { ... }
```

- Every state the engine can produce is one set of args: idle, loading,
  error, empty, ready, and every overlay (toast, warning, hint). If a state
  cannot be shown from args, the screen is hiding state.
- Copy and derived labels live here (subtitle strings, pluralization). Data
  shaping (filtering, grouping) lives in the engine or pure helpers next to it.
- Flat callbacks (`onUndo`, `onDismiss`) over callback-bearing objects, so
  stories can pass `fn()` for each.

## Views — `src/views/`

```tsx
export const InboxView = observer(function InboxView() {
  return <InboxScreen {...useInboxScreen()} />
})
```

Three lines, or a route switch that picks between views. The `observer` (or
whatever the state library needs) goes here and nowhere lower. Mount a view
with `key={id}` when a prop change should mean a fresh instance.

## Engines — `src/hooks/`, `src/stores/`

- One view-model hook per screen. It composes stores, holds any React-local UI
  state (`useState` for a filter chip is fine), subscribes on mount via one
  explicit mount hook, and returns exactly the model.
- Stores or machines, if present, are constructed once by a `createStores()`
  and injected through a provider, so Storybook and tests get fresh instances.
  Module-level singletons force stories to dodge each other with unique ids.

## Import direction

```
atoms ◀── molecules ◀── organisms ◀── screens ◀── views ──▶ hooks ──▶ stores
                                        ▲ (type-only)          │
                                        └──────────────────────┘
```

Type-only imports (`import type`, or every specifier prefixed `type`) may cross
any boundary: they are erased and carry no behavior. Value imports go one way.

## Prop typing under `exactOptionalPropertyTypes`

Callers forward possibly-undefined values (`href={row.href}`). Declare the
receiving prop as `href?: string | undefined`, not `href?: string`, or the
forward fails to compile. Declare it plain `href?: string` only when no caller
forwards.

## List items

Rows are `<li>`. The list-row molecule renders `<li>`; the organism or the
labelled-section molecule renders the `<ul>`. Row stories wrap the row in the
same section + `<ul>` chrome so it looks as it does in the app.

## Styling API

Each atom maps to one selector, token group, or style recipe. Hover-only
affordances (`opacity: 0` until the row is hovered) need a story decorator
that forces them visible, with a comment saying so. Keep the app stylesheet
imported once in the Storybook preview so stories are the real look.
