# Storybook conventions

Storybook is where the work happens, so its structure must read like the
code's. These conventions make a stories file the primary artifact of a
component, not an afterthought.

## One stories file per component, next to it

`Badge.tsx` has `Badge.stories.tsx` in the same folder. The tier check fails
on a component without one.

## Explicit tier titles

```ts
const meta = { title: "Molecules/ListRow", component: ListRow } satisfies Meta<typeof ListRow>
```

Title = `"<Tier>/<ComponentName>"`. Auto-titles from paths drift when folders
move; explicit titles are the sidebar contract.

## Sort the sidebar as the composition reads

```ts
parameters: { options: { storySort: { order: ["Anatomy", "Atoms", "Molecules", "Organisms", "Screens", "Views"] } } }
```

Put any architecture docs (`Anatomy`, `Machines`) first. The sidebar then
teaches the layout to anyone who opens it.

## Autodocs on globally, off for views

`tags: ["autodocs"]` in the preview gives every pure component a Docs page with
its props table and JSDoc. Views (connected, mock-backed) set
`tags: ["!autodocs"]`: their per-story mock overrides would collide on one page.

## One story per prop state

- Atoms: one story per variant (`High`, `Normal`, `Low`).
- Molecules and organisms: the shapes the app actually renders (`Unread`,
  `Read`, `OneLine`; `Archive`, `Restore`, `NoAction`).
- Screens: every engine state and overlay (`Loading`, `Error`, `Empty`,
  `Ready`, `WithWarnings`, `JustArchived`, ...). Put full defaults in
  `meta.args` so each story overrides one thing.
- Views: the data-driven behaviors that prove the wiring (`Default`,
  `FailedSourceStillRenders`, `ArchiveIsOptimistic`).

## `play` only where the render does not prove it

Accessible names, `aria-*` attributes, callback invocation, link targets,
text that a prop changes. Not for "it rendered".

## Fixtures shared with the mock server

Keep story data in one `.storybook/fixtures.ts`: named domain objects
(`highItem`, `readItem`, `agingRow`), collections built from them, and a fixed
clock (`FIXED_NOW`, `minutesAgo(n)`). Pure stories import fixtures directly;
the MSW handlers in `.storybook/msw-handlers.ts` serve the same objects. A
screen story and its connected counterpart then show identical rows.

Freeze time in the preview (`MockDate.set(FIXED_NOW)` in `beforeEach`) when
anything renders relative time.

## Fresh state per story

If the app has stores or machines, the preview decorator builds a new graph per
story and disposes it on unmount:

```tsx
function FreshStores({ children }) {
  const [stores] = useState(() => createStores())
  useMountEffect(() => () => stores.dispose())
  return <StoresProvider stores={stores}>{children}</StoresProvider>
}
decorators: [(Story) => <FreshStores><Story /></FreshStores>]
```

Pure stories never touch it. Connected stories start from `idle` and cannot
leak into each other.

## Stories are tests

Wire the Vitest addon so `vitest run --project=storybook` renders every story
in a real browser and runs its `play`. Keep it out of the default `test`
script if it is slow; give it `test:stories` and run it in the check pipeline.
Unit tests for engines run in node under a separate `unit` project.

## Real styles, real CSS check

Import the app stylesheet in the preview. Keep one story that asserts a
computed style the stylesheet sets, so a broken stylesheet import fails
loudly instead of rendering unstyled markup that still "passes".
