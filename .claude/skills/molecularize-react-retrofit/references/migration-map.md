# Inventory and migration map

Write this before moving anything. It is the artifact you and the user reason
about, and it becomes the checklist for the slices.

## Inventory summary

```
Components: 23 in src/components, 4 in src/pages, 2 in src/
State: 9 useState in components (5 UI-only, 4 data), 3 useEffect+fetch, 1 React context (auth), no store library
Styles: one global stylesheet, class names
Tests: 6 RTL tests (components), Storybook 8 with 4 stories (autotitles), MSW in stories
Routes: react-router, 4 routes → 4 page components in src/pages
Mocks: inline in each story file + msw handlers with their own copies
Checker baseline: 31 problems (29 strays, 2 state hooks)
```

## Map

One row per target component. A big source file yields several rows.

| Source | Target tier / name | Gives up | Blocked by | Slice |
|---|---|---|---|---|
| `components/Badge.tsx` | atoms / `Badge` | nothing | — | 3 |
| `components/Avatar.tsx` | atoms / `Avatar` | `useState` for image error → prop `fallback` | — | 3 |
| `components/ItemCard.tsx` | molecules / `ListRow` | `onClick` navigation → `onOpen(item)` prop | Badge, Avatar | 3 |
| `components/Header.tsx` | molecules / `PageHeader` | reads auth context → `user` prop | — | 3 |
| `components/ItemGrid.tsx` | organisms / `ItemList` | fetch in `useEffect` → `groups` prop | ListRow | 3 |
| `pages/Inbox.tsx` | screens / `InboxScreen` + hooks / `useInboxScreen` + views / `InboxView` | everything stateful | ItemList, PageHeader | 4a |
| `pages/Settings.tsx` | screens / `SettingsScreen` + ... | form state → engine | — | 4b |
| `components/RichEditor.tsx` | **legacy: keep for now** — wraps a third-party editor with imperative refs; needs its own design | — | — | tracked as ISSUE-123 |
| `App.tsx` | views / `App` (route switch only) | layout markup → organisms / `Shell` | all views | 6 |

Columns:

- **Gives up** names the state, fetching, or sibling layout the component
  must lose to be pure, and what it receives instead. This is the real work.
- **Blocked by** orders the slices: a molecule cannot land before its atoms.
- **Slice** is the step number from the retrofit skill (3 = atoms outward,
  4x = one page each, 6 = shell and guards).

## Legacy list

Anything marked `keep for now` gets a reason and a tracked issue. Run the
checker with `--legacy components` while the folder still exists; the
"still imports legacy" count is the progress bar, and the folder is deleted
when it hits zero.

## Before/after (fill at the end)

| Metric | Before | After |
|---|---|---|
| Components in tiers | 0 | 27 |
| Components in legacy | 29 | 1 |
| Story files | 4 | 27 |
| Checker problems | 31 | 0 (1 legacy, listed) |
| Tests passing | 6 RTL + 4 stories | 6 RTL + 23 node + 71 stories |
