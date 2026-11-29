# 02. Tokens and theme

The tokens file comes before any component. Every colour, font, radius, shadow and easing in the app is decided once, in `src/styles/tokens.css`, and components only ever refer to those decisions. That is what lets the whole app be restyled by editing one file, and it stops each new component from inventing a slightly different grey.

`web/src/styles/tokens.css` started as `templates/tokens.css` and now holds Hearsay's values. You change values in it instead of writing a new one.

## Hearsay's look

The direction is recorded in `web/DESIGN.md`: a dark-only "rain and neon" palette with a cold blue accent and amber for evidence, a newspaper serif with a typewriter face, and a pixel-art street. The values went into the tokens file on 2026-11-28, so "The defaults" below describes the template, not what is installed. What Hearsay adds to shadcn's names: `--evidence` and `--evidence-foreground` (amber), `--paper`, `--paper-foreground` and `--paper-muted` (a lore card), and `--font-document` (the typewriter face, used as `font-document`).

- Change the palette and the fonts here, by the steps under "Changing the defaults", and record the reasons in `DESIGN.md`.
- Contrast is measured, not judged by eye: convert OKLCH to linear sRGB, take the WCAG ratio, and write the lowest pair into `DESIGN.md`.
- The street is a canvas and cannot read CSS classes. Colours the Phaser scene shares with the panels (a sign, the highlight on the witness you are talking to) are read from the tokens at scene start with `getComputedStyle(document.documentElement).getPropertyValue("--primary")`, never typed again as hex. The tokens are OKLCH strings, which Phaser cannot parse, so `src/game/street.ts` paints each one onto a 1x1 canvas and reads the pixel back. Sprite art keeps its own colours.
- Third-party fonts and art must be CC0 or similarly free, and logged in `CREDITS.md` (root `CLAUDE.md`).

## The defaults

- **Colour:** shadcn/ui's neutral palette, light and dark, in OKLCH, plus `success`, `warning` and `info`. The variable names are shadcn's (`--background`, `--foreground`, `--primary`, `--muted-foreground`, `--border` and so on), so shadcn components and the chat parts use them without changes.
- **Fonts:** Geist Sans for interface and body text, Geist Serif for display headings.
- **Motion:** three easing curves and three durations.
- **Elevation:** two shadows, `raised` and `floating`.
- **Sizes and spacing:** Tailwind's built-in scales. No new steps are defined.

## Set it up

These steps were run on 2026-11-28 and do not need repeating. On Windows the template files arrive with CRLF line endings and fail Biome's formatter; `pnpm exec biome check --write` fixes that once.

1. Install what the stylesheet imports:

   ```bash
   pnpm add @fontsource-variable/geist geist tw-animate-css shadcn @ui-sdk/core @ui-sdk/react
   ```

   UI SDK is in beta and publishes often. If a release-age policy blocks the install, stop and ask instead of loosening the policy.

2. Copy the serif font file into the app. The `geist` package only exposes its fonts as Next.js font objects, so the file is copied instead of imported by package path:

   ```bash
   mkdir -p src/assets/fonts src/styles
   cp node_modules/geist/dist/fonts/geist-serif/GeistSerif-Regular.woff2 src/assets/fonts/
   ```

3. Copy `templates/tokens.css` to `src/styles/tokens.css`, and replace `src/styles.css` with `templates/styles.css`.

4. Tell Biome about Tailwind's syntax, and keep it out of generated component code. In `biome.json`, add `"!**/src/components/ui"` to `files.includes`, and add:

   ```json
   "css": { "parser": { "tailwindDirectives": true } }
   ```

   Without the parser setting Biome reports parse errors on `@theme` and `@apply`.

5. Build and check: `pnpm build && pnpm check`.

## Why the stylesheet is ordered the way it is

```css
@layer ui-sdk;

@import "tailwindcss";
@import "@ui-sdk/core/web.css" layer(components);
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "./styles/tokens.css";
```

`@layer ui-sdk;` has to come before Tailwind, and UI SDK's default styles go into the `components` layer, so Tailwind's base reset does not wipe them and a utility class still wins over them. `tokens.css` comes last so its values are the ones in force. Keep `src/styles.css` to imports and a few document-level rules; design decisions belong in the tokens file.

## Rules for using tokens

- No raw colour, font name, pixel radius, shadow, duration or cubic-bezier in a component. Use the utility that resolves to a token: `bg-background`, `text-muted-foreground`, `border-border`, `font-heading`, `rounded-lg`, `shadow-raised`, `ease-out`, `duration-(--duration-press)`. Durations are written that way because Tailwind has no theme scale for them.
- If a component needs a value that has no token, the fix is a new token with a named role, added to the tokens file in the same change. Add one only when no existing token fits the role.
- New colours are written in OKLCH. Use the `oklch-skill` skill to convert, to build a ramp, and to check contrast; do not eyeball lightness values.
- Every foreground and background pair you introduce gets a measured contrast check, in both light and dark. The Refactoring UI colour skill covers what to do when a pair fails without wrecking the hierarchy.

## The font pair

Geist Sans is the default for everything. Geist Serif is a high-contrast display face that ships in **one weight, 400**. Use it for headings and short display text through `font-heading`. Do not set it bold: the browser would fake the weight and smear the letterforms. Do not use it for body text or small labels; its hairlines are too fine at small sizes.

The template applies it to `h1` to `h3` at weight 400 with balanced wrapping. Anything else that should use it gets `font-heading font-normal`.

## Changing the defaults

All of these are edits to `src/styles/tokens.css` and nothing else.

- **A different font pair.** Change `--font-sans` and `--font-serif`, and change the `@import` and `@font-face` at the top of the file to load the new families. If the new heading face has a real bold, you can drop `font-normal` from the heading rule. Then update the font strings wherever text is measured (guide 05).
- **A different palette.** Replace the `:root` block and the `.dark` block together. Zinc and stone are the other classic shadcn bases; take the values from shadcn's theme pages and keep them in OKLCH. For a brand colour, build its ramp with `oklch-skill` and assign it to `--primary` and `--ring`, then recheck contrast for `--primary-foreground`.
- **Rounder or squarer corners.** Change `--radius`. Every radius step is derived from it.

## Dark mode

Dark values apply under a `.dark` class on an ancestor, usually `<html>`. The scaffold has no theme switch, and Hearsay does not get one: it is dark only (`web/DESIGN.md`), with `class="dark"` on `<html>` in the root route. If a switch is ever added, set the class before the first paint (an inline script in the document head, or a cookie read on the server), or the page flashes light before going dark.
