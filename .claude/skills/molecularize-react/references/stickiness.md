# Making the convention stick

Agents lose context. New sessions start cold. Compaction drops the paragraph
where the layout was explained. The convention has to survive on artifacts the
next agent will see anyway, and on checks that fail when it is ignored.

## What directory structure alone buys

Seeing `src/atoms/ src/molecules/ src/organisms/ src/screens/ src/views/
src/hooks/` is enough for most agents to infer "put the new button in
`atoms/`". It does not tell them that screens take one model object, that
state may not live below views, that stories are mandatory, or why. And an
agent under time pressure will still drop a `useState` into a molecule
because nothing stops it. Folder names are the first layer, not the last.

## The layers, in order of how early an agent meets them

| Layer | What the agent sees | Buys | Does not buy |
|---|---|---|---|
| 1. Folder names | `ls src/` | Tier recall | Rules, rationale, enforcement |
| 2. `src/Anatomy.mdx` | The first file the agent-instructions row tells it to read; also the top of the Storybook sidebar | The tier table, the composition tree, where state lives, the rules, the vocabulary to talk about it | Enforcement |
| 3. Agent-instructions row | One row in `AGENTS.md` / `CLAUDE.md`: "Change React UI → read `src/Anatomy.mdx`, then the tier folder; below `views/` components are pure" | Routing on every session start | Depth |
| 4. Auto-loaded rule file | e.g. `.claude/rules/react-tiers.md`, ten lines | Survives compaction because the harness re-injects it | Anything the file does not say |
| 5. Structural check | `check-tiers.mjs` or ESLint boundaries in the check script | Enforcement: upward imports, state below views, missing stories fail the build | Naming quality, tier judgment |
| 6. Storybook sidebar | Tiers as top-level groups, docs first | Teaches the layout visually to humans and agents who open it | Nothing on its own |

Layers 1 to 4 are about remembering. Layer 5 is about not being able to forget.
Put in all six on a new app; they take under an hour together.

## Snippets

### Agent-instructions row (AGENTS.md / CLAUDE.md)

```
| Change React UI | `src/Anatomy.mdx`, then the tier folder (`atoms/` → `molecules/` → `organisms/` → `screens/` → `views/`) | The component's `*.stories.tsx`; `node scripts/check-tiers.mjs src` | Below `views/` components are pure props → markup; state lives in `hooks/` (and `stores/`); one view-model hook per screen exporting its props type; every component has a story |
```

### Auto-loaded rule file (`.claude/rules/react-tiers.md` or equivalent)

```
# React tiers

`src/` is organized as atoms → molecules → organisms → screens → views.
Everything below `views/` is a pure function of props: no state hooks, no
stores, no fetch. State lives in `hooks/` (one `useXScreen()` per screen,
exporting `XScreenModel`) and `stores/`. Every component has a sibling
`*.stories.tsx` titled `"<Tier>/<Name>"`. Read `src/Anatomy.mdx` before adding
or moving a component. `node scripts/check-tiers.mjs src` must pass.
```

### Check script in the pipeline

```json
"scripts": {
  "check:tiers": "node scripts/check-tiers.mjs src",
  "test": "pnpm check:tiers && vitest run --project=unit"
}
```

### ESLint boundaries (when ESLint is already present)

See `references/templates.md`. Prefer the script when the repo has no ESLint;
a check that needs a new toolchain is a check that gets postponed.

## Vocabulary

Give the team and the agents one way to name things: *"the `ListRow`
molecule"*, *"the `InboxScreen` › `Error` story"*, *"`useInboxScreen` should
hide the hint on `/archive`"*. Each phrase resolves to one file and one Docs
page. Put this paragraph in `Anatomy.mdx` so it is quoted, not reinvented.

## When the convention is questioned

It will be, usually as "this is a lot of files for a small component". The
honest answer: the files are small, the tiers cost one folder decision, and
what they buy is that every visual state is reachable from Storybook args
without a server. If a project truly has three components and no Storybook,
skip the skill; the moment it has a Storybook, adopt it whole.
