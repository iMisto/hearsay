# Design decisions

Read this before any interface work. The owner chose the direction on 2026-11-28; the values were built the same day and are in `src/styles/tokens.css`.

## Decided

- **Palette: rain and neon.** Near-black blue-grey surfaces (hue 255) and off-white text. One cold accent: the blue of the Blue Lantern's lamp (`--primary`), used for the primary action and focus. One warm accent, amber (`--evidence`), reserved for evidence: citations, a card being filed, notebook entries, attached evidence. Amber means "this is something you now hold" and is used for nothing else.
- **Paper.** A lore card is shown as a typed sheet: `--paper` with `--paper-foreground`. It is the only light surface in the app, so a card reads as an object on the desk.
- **Fonts.** Newsreader (variable) is the newspaper serif: headings and what a witness says. Courier Prime is the typewriter face (`font-document`): lore cards, notebook entries, citation chips. Geist is the plain sans for labels and controls, and for what the player types.
- **Dark only.** There is no light theme and no switch. `class="dark"` is on `<html>`, and `:root` carries the same values.
- **Corners are nearly square** (`--radius: 0.25rem`), to sit with pixel art and newsprint.
- **The street is top-down pixel art** from one pack, the Kenney RPG Urban Pack (CC0, `CREDITS.md`), darkened to night with rain and pools of lamp light. The canvas is scaled by whole numbers with smoothing off. Panels over it use the fonts above, never a pixel font.
- **Panels float over the street.** The dialogue sits along the bottom so the witness stays in view; the notebook and the accusation are centred. The street dims behind a panel but stays visible.
- **The outcome is never labelled.** An answer, a deflection and a refusal are told apart by what the witness says. A filed card is the one reward, and only it gets amber and a slightly longer entrance.
- **Loaders.** `Spinner` is loading.dev's `Arc`, for a button that is submitting. `ThinkingIndicator` is `LinearDots`, for a witness about to speak.

## Measured

Contrast (WCAG 2) for every text and background pair in use, on 2026-11-28. The lowest is `paper-muted` on `paper` at 5.1:1; body text on any surface is above 12:1; `muted-foreground` is above 6:1 on every surface.

## Still open

- The entrance of a filed card has not been through the `animate` and `review-animations` skills.
- No screen has been through `break-ui` (long names, text at 200 percent) beyond the long-text stories.
- Phone layout. The panels fit a narrow screen, but walking needs a keyboard.
