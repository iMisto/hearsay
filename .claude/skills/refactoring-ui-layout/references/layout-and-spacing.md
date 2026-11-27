# Layout and spacing: allocate space by purpose

Distilled from Adam Wathan and Steve Schoger, *Refactoring UI*, “Layout and Spacing,” PDF pp. 65–100. Page ranges identify source discussions; examples are synthesized. Present-day qualifications are separated at the end.

## Start spacious, then constrain deliberately (pp. 66–69)

**Diagnosis:** A screen technically fits but feels crowded. **Decision:** Determine its information priorities first; do not make all content equally spacious. **Action:** Try generous spacing, then reduce it until the whole composition works. Adding tiny increments to a cramped starting point often stops at merely tolerable. Judge the component in the full screen: space that looks excessive in isolation may be appropriate in context. **Check:** Important content has breathing room without disconnecting related elements.

Density is a legitimate product decision. A monitoring dashboard may need simultaneous visibility more than a calm, spacious appearance. Choose compact spacing because the task benefits, not because the initial layout happened to be crowded. Check the information needed together remains visible and legible.

## Constrain choices with a useful scale (pp. 70–74)

**Diagnosis:** Every margin and width requires pixel-by-pixel deliberation. **Decision:** Reuse a small spacing/sizing scale rather than inventing values per component. **Action:** Select an existing token, then try the adjacent meaningful step if it is insufficient. **Check:** Similar relationships use consistent values and decisions no longer depend on imperceptible differences.

A simple “all multiples of four” rule can still leave too many choices at large sizes. Relative difference matters: changing 12 to 16 is substantial; changing 500 to 520 is much less visible. Use small absolute steps near the bottom and larger ones toward the top. The book proposes roughly 25% separation as a heuristic and builds a sample from factors and multiples of 16, such as 4, 8, 12, 16, 24, 32, 48, and 64 before larger steps. Its full illustrated scale is not an exact mathematical progression; do not enforce the percentage mechanically or replace a working design system.

## Give content the width it needs (pp. 76–82)

Available screen area is not a requirement to fill it. A narrow form can remain narrow even when navigation spans the page. Widening inputs and spreading related content apart merely to match another region makes interpretation harder. Conversely, do not force genuinely wide content into a tiny container.

If a large canvas makes restraint difficult, start with a narrow layout; the book uses about 400px as an example. Expand it and remove actual small-screen compromises rather than automatically stretching everything. When a narrow section looks unbalanced in a wide page, split distinct responsibilities into columns: supporting explanation beside the form can use space without making the fields excessively wide. Check both useful field width and the reading relationship; stack columns when necessary.

## Use grids where they help, not as a width policy (pp. 84–90)

A column grid simplifies alignment, but percentage widths imply intentional scaling. Ask whether each region should actually grow or shrink:

- A sidebar occupying one quarter of the page may waste space on a wide screen and wrap awkwardly on a narrower one. Prefer a content-appropriate stable width, with the main area taking the remaining space. The main area may still use an internal grid.
- Apply the same reasoning within components: choose proportional widths only for parts meant to change with their container.
- A login card switched between different column spans can paradoxically become wider on a medium viewport than a larger one. Give it a content-appropriate maximum width and let it shrink only when available space requires it, including outer gutters.

**Check:** Resize continuously, not just between two screenshots. Width changes should serve content rather than an arbitrary grid breakpoint.

## Scale independently rather than uniformly (pp. 92–95)

Large headings generally need to contract more than body text on small screens; preserving a fixed heading/body ratio can leave the heading disproportionately large. Relative units are not the problem: assuming one ratio works everywhere is. Tune each role for its context.

The same applies inside components. Enlarging a button’s text and padding by identical proportions resembles zooming the same object. Larger variants can have disproportionately more padding; smaller variants can be tighter. Check each variant independently for balance, readable text, and usable interaction area rather than preserving a formula.

## Make membership obvious (pp. 96–99)

When borders or backgrounds do not explicitly delimit groups, space must do the job. Use larger gaps **between** groups than **within** them. Keep a form label nearer its own input than the neighboring input; leave more room above a section heading than between it and its following content; separate multi-line bullets more than lines within a bullet. Apply the same test horizontally to adjacent information clusters.

**Check:** Users can assign every label, heading, and supporting detail to its group without reading the whole screen.

## Present-day qualifications and verification

- The book’s physical-screen-resolution comparison is not a CSS viewport rule. Work with actual rendered viewport space; its pixel examples are illustrations, not device breakpoints.
- Stable widths still need a narrow-screen fallback. Preserve reflow, meaningful reading order, text zoom, and long/localized content; do not solve crowding by clipping necessary content.
- Do not copy the example reduction to 14px body text as a readability target. Preserve accessible text and target sizes while adjusting large elements and padding.
- Inspect narrow, intermediate, and wide layouts. Confirm no accidental width jumps, ambiguous groups, clipped controls, excessive stretching, or lost keyboard/focus access. Record any intentional dense-layout tradeoff.
