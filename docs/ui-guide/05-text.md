# 05. Text

Most text needs nothing more than CSS. Reach for Pretext (`@chenglou/pretext`) when the layout has to know how text will wrap before it renders, or has to control where lines break. It measures and lays out multi-line text in JavaScript without touching the DOM, using the browser's own font engine as the reference, so the numbers match what the browser paints.

```bash
pnpm add @chenglou/pretext
```

Its README is the API reference: `https://github.com/chenglou/pretext`. Read it before first use. For anything chat-shaped, also read `https://github.com/chenglou/pretext/blob/main/pages/demos/markdown-chat.md`, which walks through each pattern and says when you can skip it.

## Try CSS first

| Need | CSS that already does it |
| --- | --- |
| Even line lengths in a heading | `text-wrap: balance` (the tokens file applies it to `h1` to `h3`) |
| No single word alone on the last line of a paragraph | `text-wrap: pretty` |
| Cut a block off after N lines | `line-clamp-N` |
| A comfortable line length | `max-w-prose`, or a `ch`-based max width |
| Numbers that line up in columns | `tabular-nums` |

## When to use Pretext

| Situation | What Pretext gives you | API |
| --- | --- | --- |
| A bubble or tooltip that should be exactly as wide as its longest line, with no dead space on the right of wrapped text | The widest line's width at a given maximum | `measureLineStats`, `walkLineRanges` |
| A virtualised list of text rows, where estimated heights make the scrollbar jump | Exact row heights before paint | `prepare` + `layout` |
| New text arriving above the reader without the page shifting | The height to reserve, in advance | `prepare` + `layout` |
| A text area that grows with its content | Line count for the current width | `prepare` with `{ whiteSpace: "pre-wrap" }` |
| Text flowing around a shape, or lines of different widths | One line at a time, at a width you choose | `layoutNextLineRange` |
| Truncating in the middle of a path or a name | Where the lines break | `layoutWithLines` |
| A test that fails when a button label wraps to two lines | Line counts without a browser layout | `prepare` + `layout` |
| Text mixing fonts, code spans, mentions or chips | Layout of mixed inline pieces | `@chenglou/pretext/rich-inline` |

## Rules that keep the numbers right

1. **Measure with the font you paint with.** `prepare(text, font)` takes a canvas font string such as `'16px "Geist Variable"'`. The size, weight and family have to match the CSS for that text exactly, as do `line-height` and `letter-spacing`. Keep these strings in one module (`src/text-styles.ts`) next to the CSS they mirror, so a font change in the tokens file is one edit there too. If the two drift apart, the measurements are wrong and nothing warns you.
2. **Wait for the fonts.** Measurements taken before a web font loads are the fallback font's. Wait for `document.fonts.ready` before the first `prepare`. If a font can arrive later, call `clearCache()` and prepare again.
3. **Prepare once, lay out many times.** `prepare` does the measuring; `layout` is arithmetic. On resize, call only `layout`. Calling `prepare` again for the same text and font throws the saving away.
4. **Paint the way you measured.** Give the element the same font, line height and content width, plus `overflow-wrap: break-word`, which is what Pretext assumes and is not the CSS default.
5. **It runs in the browser.** It measures with canvas, so it cannot run during server rendering. Call it in a client-only path and render a sensible fallback on the server, such as the CSS maximum width.
6. **Use whole-pixel font sizes and named fonts**, and set `lang` on the document. The README's caveats list what is not supported.

## In the tiers

Measuring is computation, so it belongs in an engine. Put Pretext calls in the view-model hook or a helper it calls, and pass the result down as props (`width`, `height`, `lines`). An atom receives `width={212}`; it does not import Pretext. That keeps every component renderable in a story with fixed numbers.

## In the chat

The message scroller already skips rendering work for rows off screen, so most conversations need no measuring at all (guide 04). Pretext earns its place in two cases:

- **Shrink-wrapped bubbles.** A person's message that wraps should not leave an empty strip on the right of the bubble. Measure the widest line and size the bubble to `Math.ceil(width)`, capped at the maximum.
- **A virtualised transcript.** If a conversation becomes large enough to virtualise, give TanStack Virtual exact heights from Pretext instead of estimates. Estimates make the scrollbar thumb jump and land jumps to a message in the wrong place.

Streaming text is the hard case: markdown is not stable while it grows, so a message has to be parsed again as tokens arrive. The markdown chat walkthrough lists this as not covered. Measure settled messages, and let the browser lay out the one that is still streaming.

## Do not use it for

Ordinary paragraphs, labels and headings that CSS handles; anything rendered on the server; a full rich-text editor. It is a measuring tool for the places where layout depends on text.

## Text on the street

Text drawn inside the Phaser canvas (a name over a witness, the "press E" prompt) is not DOM text: CSS does not wrap or truncate it, and screen readers cannot read it. Keep canvas text to a few short labels, and put anything the player has to read or act on in a React panel. The paths in this guide are under `web/`.
