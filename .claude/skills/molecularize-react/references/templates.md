# Templates

Copy, rename, fill. Every skeleton assumes `strict` TypeScript with
`exactOptionalPropertyTypes`.

## Atom — `src/atoms/Badge.tsx`

```tsx
/** One-line JSDoc: what it shows and the one design rule it embodies. */
export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "warn" | "bad"; children: ReactNode }) {
  return <span className={`badge badge-${tone}`}>{children}</span>
}
```

## Molecule — `src/molecules/ListRow.tsx`

```tsx
import { Badge } from "../atoms/Badge.tsx"
import { Timestamp } from "../atoms/Timestamp.tsx"
import { Title } from "../atoms/Title.tsx"
import type { Item } from "../types.ts"

/** One item in a list. Renders `<li>`; the organism owns the `<ul>`. */
export function ListRow({ item }: { item: Item }) {
  return (
    <li className={item.read ? "row read" : "row"}>
      <Badge tone={item.tone} />
      <Title title={item.title} href={item.href} />
      <Timestamp iso={item.occurredAt} />
    </li>
  )
}
```

## Organism — `src/organisms/ItemList.tsx`

```tsx
import { ListRow } from "../molecules/ListRow.tsx"
import { Section } from "../molecules/Section.tsx"
import type { ItemGroup } from "../types.ts"

/** Groups → sections → rows. Renders nothing when empty; the screen says why. */
export function ItemList({ groups }: { groups: readonly ItemGroup[] }) {
  return (
    <>
      {groups.map((group) => (
        <Section key={group.id} label={group.label} count={group.items.length}>
          {group.items.map((item) => <ListRow key={item.id} item={item} />)}
        </Section>
      ))}
    </>
  )
}
```

## View-model hook — `src/hooks/useInboxScreen.ts`

```ts
import { useCallback, useState } from "react"
import { useStores } from "../stores/StoresContext.tsx"
import type { Filter, ItemGroup } from "../types.ts"
import type { LoadState } from "../stores/Resource.ts"
import { useMountEffect } from "./useMountEffect.ts"

/** Everything `InboxScreen` renders. The hook is the engine; the screen is the terminal. */
export interface InboxScreenModel {
  state: LoadState<ItemGroup[]>
  filter: Filter
  groups: readonly ItemGroup[]
  onFilter: (next: Filter) => void
  onRefresh: () => void
}

export function useInboxScreen(): InboxScreenModel {
  const { inbox } = useStores()
  const [filter, setFilter] = useState<Filter>("all")
  useMountEffect(() => inbox.activate())
  const state = inbox.resource.state
  const groups = state.status === "ready" ? applyFilter(state.value, filter) : []
  const onRefresh = useCallback(() => void inbox.resource.load(), [inbox])
  return { state, filter, groups, onFilter: setFilter, onRefresh }
}
```

## Screen — `src/screens/InboxScreen.tsx`

```tsx
import { ErrorPanel } from "../atoms/ErrorPanel.tsx"
import { Placeholder } from "../atoms/Placeholder.tsx"
import type { InboxScreenModel } from "../hooks/useInboxScreen.ts"   // type-only
import { FilterBar } from "../molecules/FilterBar.tsx"
import { PageHeader } from "../molecules/PageHeader.tsx"
import { ItemList } from "../organisms/ItemList.tsx"

/** The inbox as a function of its model. Every state is one set of args. */
export function InboxScreen({ state, filter, groups, onFilter, onRefresh }: InboxScreenModel) {
  return (
    <>
      <PageHeader title="Inbox" onRefresh={onRefresh} />
      <FilterBar active={filter} onSelect={onFilter} />
      <main>
        {state.status === "loading" ? <Placeholder>Loading…</Placeholder> : null}
        {state.status === "error" ? <ErrorPanel message={state.message} /> : null}
        {state.status === "ready" && groups.length === 0 ? <Placeholder>Nothing here.</Placeholder> : null}
        <ItemList groups={groups} />
      </main>
    </>
  )
}
```

## View — `src/views/InboxView.tsx`

```tsx
import { observer } from "mobx-react-lite"   // or nothing, for libraries that re-render via hooks
import { useInboxScreen } from "../hooks/useInboxScreen.ts"
import { InboxScreen } from "../screens/InboxScreen.tsx"

export const InboxView = observer(function InboxView() {
  return <InboxScreen {...useInboxScreen()} />
})
```

## Component stories — `src/molecules/ListRow.stories.tsx`

```tsx
import type { Meta, StoryObj } from "@storybook/react-vite"
import { readItem, unreadItem } from "../../.storybook/fixtures.ts"
import { ListRow } from "./ListRow.tsx"

const meta = {
  title: "Molecules/ListRow",
  component: ListRow,
  // Rows are <li>; show them in the chrome they get in the app.
  decorators: [(Story) => <section className="section"><ul><Story /></ul></section>],
} satisfies Meta<typeof ListRow>

export default meta
type Story = StoryObj<typeof meta>

export const Unread: Story = { args: { item: unreadItem } }
/** Read rows dim as a whole; nothing else changes. */
export const Read: Story = { args: { item: readItem } }
```

## Screen stories — `src/screens/InboxScreen.stories.tsx`

```tsx
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn } from "storybook/test"
import { groups } from "../../.storybook/fixtures.ts"
import { InboxScreen } from "./InboxScreen.tsx"

const meta = {
  title: "Screens/InboxScreen",
  component: InboxScreen,
  args: { state: { status: "ready", value: groups }, filter: "all", groups, onFilter: fn(), onRefresh: fn() },
} satisfies Meta<typeof InboxScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Ready: Story = {}
export const Loading: Story = { args: { state: { status: "loading" }, groups: [] } }
export const Error: Story = {
  args: { state: { status: "error", message: "HTTP 502" }, groups: [] },
  play: async ({ canvas }) => { await expect(canvas.getByRole("alert")).toHaveTextContent("HTTP 502") },
}
export const Empty: Story = { args: { state: { status: "ready", value: [] }, groups: [] } }
```

## View stories — `src/views/InboxView.stories.tsx`

```tsx
const meta = {
  title: "Views/InboxView",
  component: InboxView,
  tags: ["!autodocs"],   // connected: per-story mock overrides would collide on one docs page
} satisfies Meta<typeof InboxView>

export const Default: Story = {
  play: async ({ canvas }) => { await expect(await canvas.findByText(/first fixture title/)).toBeVisible() },
}
```

## `src/Anatomy.mdx`

```mdx
import { Meta } from "@storybook/addon-docs/blocks"

<Meta title="Anatomy" />

# UI anatomy

Five tiers. Everything below **Views** is a pure function of its props.

| Tier | Folder | What lives there | Owns state? |
|---|---|---|---|
| **Atoms** | `src/atoms/` | ... | No |
| **Molecules** | `src/molecules/` | ... | No |
| **Organisms** | `src/organisms/` | ... | No |
| **Screens** | `src/screens/` | ... | No |
| **Views** | `src/views/` | Engine wired to terminal; `observer` components | Via hooks |

| Screen | Engine | Model type |
|---|---|---|
| `InboxScreen` | `useInboxScreen()` | `InboxScreenModel` |

## Composition tree

```
App ── useShell
└─ Shell ── ViewNav ── ViewTab*
   └─ InboxView ── useInboxScreen → InboxScreen
      ├─ PageHeader
      ├─ FilterBar ── Chip*
      ├─ Placeholder | ErrorPanel
      └─ ItemList ── Section* ── ListRow* ── Badge · Title · Timestamp
```

## Where state lives

| Engine | Holds | Read by |
|---|---|---|

## Rules

- Below Views, no hooks and no state library.
- The model type is exported by the hook, not the screen.
- A new state starts as a Screen story.
- Rows are `<li>`; their stories wrap them the same way.
- Every component has a sibling `*.stories.tsx` titled `"<Tier>/<Name>"`.

## Talking about it

Name the tier and the piece: *"the `ListRow` molecule"*, *"the `InboxScreen` › `Error` story"*.
```

## `.storybook/preview.tsx`

```tsx
import type { Preview } from "@storybook/react-vite"
import MockDate from "mockdate"
import { mswLoader } from "msw-storybook-addon/csf3"
import { useState, type ReactNode } from "react"
import "../src/styles.css"
import { useMountEffect } from "../src/hooks/useMountEffect.ts"
import { createStores } from "../src/stores/createStores.ts"
import { StoresProvider } from "../src/stores/StoresContext.tsx"
import { FIXED_NOW } from "./fixtures.ts"
import { mswHandlers } from "./msw-handlers.ts"

function FreshStores({ children }: { children: ReactNode }) {
  const [stores] = useState(() => createStores())
  useMountEffect(() => () => stores.dispose())
  return <StoresProvider stores={stores}>{children}</StoresProvider>
}

const preview: Preview = {
  parameters: {
    options: { storySort: { order: ["Anatomy", "Atoms", "Molecules", "Organisms", "Screens", "Views"] } },
    a11y: { test: "todo" },
  },
  tags: ["autodocs"],
  decorators: [(Story) => <FreshStores><Story /></FreshStores>],
  loaders: [mswLoader()],
  async beforeEach({ msw }) {
    msw.use(...mswHandlers)
    MockDate.set(FIXED_NOW)
    return () => MockDate.reset()
  },
}
export default preview
```

## ESLint boundaries (flat config, when ESLint is already installed)

```js
// eslint.config.js — one override per tier; `no-restricted-imports` needs no plugin.
const below = (tiers) => tiers.map((t) => `**/${t}/*`)
const stateLibs = ["mobx", "mobx-react-lite", "zustand", "jotai", "redux", "@reduxjs/toolkit", "@tanstack/react-query"]
const noState = { name: "react", importNames: ["useState", "useReducer", "useEffect", "useLayoutEffect", "useContext", "useSyncExternalStore"], message: "State lives in hooks/ and stores/; components below views/ take props." }

export default [
  { files: ["src/atoms/*.tsx"],     rules: { "no-restricted-imports": ["error", { paths: [noState, ...stateLibs], patterns: below(["molecules", "organisms", "screens", "views", "hooks", "stores"]) }] } },
  { files: ["src/molecules/*.tsx"], rules: { "no-restricted-imports": ["error", { paths: [noState, ...stateLibs], patterns: below(["organisms", "screens", "views", "hooks", "stores"]) }] } },
  { files: ["src/organisms/*.tsx"], rules: { "no-restricted-imports": ["error", { paths: [noState, ...stateLibs], patterns: below(["screens", "views", "hooks", "stores"]) }] } },
  { files: ["src/screens/*.tsx"],   rules: { "no-restricted-imports": ["error", { paths: [noState, ...stateLibs], patterns: below(["views", "stores"]) }] } },
]
// Type-only imports from hooks/ into screens/ are allowed: add `allowTypeImports: true` to each pattern object if your ESLint version supports it, or keep the model type re-exported from a types file.
```

## Agent-instructions row

```
| Change React UI | `src/Anatomy.mdx`, then the tier folder | The component's `*.stories.tsx`; `node scripts/check-tiers.mjs src` | Below `views/` components are pure props → markup; state lives in `hooks/` and `stores/`; one view-model hook per screen exporting its props type; every component has a story |
```
