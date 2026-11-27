# Legacy shapes and where they go

The patterns you will meet in an existing app, and the target in the tiered
layout. The rule underneath all of them: the component keeps its markup and
loses its behavior; the behavior moves to an engine and comes back as props.

## Flat `components/` folder

Classify each file with the five questions. Move in dependency order (atoms
before the molecules that use them). Files that do not classify cleanly go
to the legacy list with a reason, not to a guessed tier.

## `useState` for UI-only state (open/closed, hovered, active tab)

- If a story must show the state, it becomes a controlled prop pair
  (`open`, `onOpenChange`) and the view-model hook owns the value.
- If it is purely transient and never needs showing (hover), prefer CSS.
- A popover or menu that is genuinely self-contained can keep a headless hook
  (`useDisclosure`) in `hooks/` and the component takes its output as props.
  See the `headless-component` skill for the hook shape.

## `useEffect` + `fetch` inside a component

Move the fetch and its state to the engine (a hook, or a store behind the
hook). The component receives `state: { status, value | message }`. Screens
render the loading, error, and empty branches from that; stories show each.

## React context for cross-cutting state (auth, theme, current user)

The provider becomes part of `createStores()` or sits next to it; views read
it through the view-model hook and pass values down. Components below views
never call `useContext`. A theme that only affects CSS can stay a CSS
variable on the root.

## Store libraries already present (Redux, Zustand, MobX, react-query)

Keep the library. Wrap access in the view-model hooks so only `views/` and
`hooks/` import it. If stores are module singletons, add a `createStores()`
and a provider so Storybook can build a fresh graph per story; until then,
connected stories must use distinct ids to avoid sharing state.

## Route components (`pages/`)

Each becomes screen + view-model hook + view. The router's switch stays in the
`App` view. Route params flow into the hook as arguments (`useXScreen(id)`)
and the view mounts with `key={id}` so a param change remounts.

## Layout wrappers (`Layout.tsx`, `Page.tsx`)

Organisms with `children` slots (`Shell`). Navigation inside them is a
molecule (`ViewNav`) of atoms (`ViewTab`), controlled by the router through
the `App` view.

## Components that render `<li>` or table rows

They stay list items. Their stories wrap them in the parent chrome
(`<ul>` inside the section) so they look as they do in the app.

## Styling approaches

- **Global stylesheet, class names:** the atom takes the class name; nothing
  else uses that selector. Import the stylesheet in the Storybook preview.
- **CSS modules:** the module moves with the atom.
- **Tailwind:** the atom is the recipe; do not repeat its class string elsewhere.
- **styled-components / emotion:** the styled element is the atom.

## Existing tests

- React Testing Library tests keep running throughout; they are the
  regression net. Once the equivalent story with a `play` exists, the RTL
  test may go, in a later change.
- Engine logic gets node unit tests (pure transition functions, hooks via a
  small harness or by testing the store they read).

## Existing Storybook

- Replace autotitles with explicit `"<Tier>/<Name>"` titles.
- Add `storySort` by tier, `autodocs` globally, `!autodocs` on views.
- Move inline story data to `.storybook/fixtures.ts`; make MSW handlers import it.

## Third-party widgets with imperative refs (editors, maps, charts)

Usually the legacy list. Wrap them once in a molecule that exposes a
declarative props surface, when there is time; until then, keep them where
they are with a tracked issue and let the checker count the imports.
