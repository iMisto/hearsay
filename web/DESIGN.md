# Design decisions

Read this before any interface work. The owner made these choices on 2026-11-28. None of them is in `src/styles/tokens.css` yet; the file still holds the neutral defaults.

## Decided

- **Palette: rain and neon.** Near-black blue-grey surfaces and off-white text. One cold accent: the blue of the Blue Lantern's lamp, used for the primary action and focus. One warm accent, amber, reserved for evidence: citations, a card being filed, notebook entries. Amber means "this is something you now hold" and is used for nothing else.
- **Fonts: a newspaper serif and a typewriter face.** The serif is for headings and for what a witness says. The typewriter face is for documents: lore cards, the blotter, the notebook. Interface labels and controls stay in a plain sans so they stay legible at small sizes.
- **Dark only.** There is no light theme and no switch. `class="dark"` goes on `<html>`.
- **The street is top-down pixel art**, with walking between the four locations, drawn from CC0 packs.

## Still open

- The exact colour values. Build them in OKLCH with the `oklch-skill` skill and measure contrast for every text and background pair (guide 02).
- Which serif and which typewriter face. Both must be free to ship, self-hosted like the current fonts, and logged in `CREDITS.md`.
- Which sprite and tile packs. Pixel art from different packs rarely matches, so choose one family for the whole block.
- How pixel art and the panels sit together: the canvas is scaled by whole numbers with smoothing off, and the panels over it use the fonts above, not a pixel font.
- The two loading indicators (guide 03).
