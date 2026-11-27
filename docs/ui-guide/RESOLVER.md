# Routing table for CLAUDE.md

Copy everything between the two marker comments into the project's `CLAUDE.md`, markers included. If a block with these markers is already there, replace it. Leave the rest of `CLAUDE.md` alone.

The table exists so that a session starting cold reads the right guide and loads the right skills before it touches the interface, instead of working from memory.

<!-- ui-guide:start -->
## UI work: read the guide first

The web client is in `web/`: paths written `src/...` below are `web/src/...`, and `pnpm` runs from `web/`. Before any interface work, find the row that matches the task, read that guide, and use the skills it names. The guides record decisions already made for this project and commands that were verified against it; follow them over your own defaults. If a guide turns out to be wrong or out of date, fix the guide in the same change.

| When the task is | Read first | Skills to use |
| --- | --- | --- |
| Adding a TanStack library, environment variables, deployment of the client | `docs/ui-guide/01-scaffold.md` | TanStack Intent: `pnpm exec intent list`, then `intent load` the matching skill |
| Colours, fonts, radii, shadows, motion values, dark mode, anything in `src/styles` | `docs/ui-guide/02-tokens-and-theme.md` | `oklch-skill`, `refactoring-ui-color`, `refactoring-ui-typography` |
| Adding, moving or splitting a component; choosing a component library; loaders and spinners | `docs/ui-guide/03-components.md` | `molecularize-react`, `ui-sdk`, `pick-ui-library` |
| The street (the Phaser scene) and how it talks to the panels; the notebook, inspector and accuse screens | `docs/ui-guide/03-components.md` | `molecularize-react` |
| Reorganising components that already exist into tiers | `docs/ui-guide/03-components.md` | `molecularize-react-retrofit` |
| Anything in the witness dialogue: thread, turns, composer, citations, the stream from the API | `docs/ui-guide/04-chat.md` | `molecularize-react`, `animate` for a filed card |
| Text that must fit, wrap, balance, truncate or be measured | `docs/ui-guide/05-text.md` | `refactoring-ui-typography` |
| Designing a new screen or feature | `docs/ui-guide/06-design-and-motion.md` | `refactoring-ui-workflow`, `refactoring-ui-layout`, `prototype` |
| A screen that looks crowded, flat or unfinished | `docs/ui-guide/06-design-and-motion.md` | `refactoring-ui-layout`, `refactoring-ui-typography`, `refactoring-ui-color`, `refactoring-ui-polish` |
| Hover, press and focus states; popovers and tooltips; drag and swipe | `docs/ui-guide/06-design-and-motion.md` | `emil-design-eng`, `gestures` |
| Adding or changing animation | `docs/ui-guide/06-design-and-motion.md` | `animate`, `choreograph`, `review-animations`, `animation-performance` |
| Checking UI work before calling it done | `docs/ui-guide/06-design-and-motion.md` | `break-ui`, `review-animations`, `mobile-native` for phone layouts |
| The end of a session where design choices were corrected | `docs/ui-guide/06-design-and-motion.md` | `learn-taste` (writes the rules to `DESIGN.md`) |

Always, for interface work:

- Design values come from `src/styles/tokens.css`. No raw colours, font names, radii, shadows or easings in components.
- Components go in a tier folder (`src/atoms`, `molecules`, `organisms`, `screens`, `views`). State stays in `src/hooks` and `src/stores`. Every component has a story.
- Dialogue parts come from shadcn/ui AI Elements, interactive behaviour from UI SDK, loaders from loading.dev. The street is Phaser, kept in `src/game` and mounted by one organism.
- The client never calls a model, holds no secrets, and shows only cards the session has earned. Story fixtures never quote the encrypted spoiler files.
- Read `DESIGN.md` if it exists. Look at the rendered result before saying the work is finished.
<!-- ui-guide:end -->
