# Working with color

Source: Adam Wathan and Steve Schoger, *Refactoring UI*, “Working with Color,” PDF
pp. 137–170. The seven sections below synthesize the chapter; the final section
separately supplies current accessibility facts and implementation safeguards.

## 1. Use meaningful color controls — pp. 138–141

**Diagnose:** Related hex/RGB values are difficult to adjust by inspection.
**Decide/action:** The book uses HSL to separate hue, saturation, and lightness.
Hue locates a color around the wheel (red 0°, green 120°, blue 240°); zero
saturation removes hue's visible effect. HSL lightness reaches black at 0% and
white at 100%; 50% is not a universal palette starting point.

Do not confuse HSL with HSB/HSV: zero HSB brightness is black, but maximum
brightness is white only at zero saturation. Fully saturated HSB at maximum
brightness corresponds to fully saturated HSL at 50% lightness.
**Check:** Identify the editor's model before transferring values.

**Present-day qualification:** Preserve the existing token format and color
model, including OKLCH; HSL is a useful explanation, not a required migration.
The book's browser-support claim is outdated: browsers are not limited to HSL.

## 2. Supply colors for interface roles — pp. 142–147

**Diagnose:** A five-swatch scheme cannot supply readable text, layered surfaces,
controls, and semantic states. **Decide/action:** Plan three groups:

- **Neutrals:** roughly 8–10 useful shades for text, panels, backgrounds, and
  controls. The book favors very dark grey over black aesthetically; black is
  not prohibited when required by the design or contrast needs.
- **Primary:** usually one or two families for actions and active navigation,
  with roughly 5–10 shades each. Pale variants tint surfaces; dark variants carry text.
- **Accents:** restrained families for feature emphasis, destructive actions,
  warnings, and positive outcomes. Each needs multiple shades. Charts, calendars,
  and tags may require additional category colors; complex products can justify
  around ten families, not every product should have them.

**Check:** Each family has a real role, and supporting accents do not overpower
primary actions. Quantities are starting heuristics rather than mandatory quotas.

## 3. Define reusable ramps before improvising — pp. 148–151

**Diagnose:** Per-component lightening/darkening produces near-duplicate colors.
**Decide/action:** Choose a fixed ramp, then refine it in actual components:

1. Pick a chromatic base that works as a button background, not an arbitrary
   numeric midpoint. **Check:** It works with its intended label color.
2. Choose a dark endpoint for text and a pale endpoint for a tinted background;
   an alert lets you judge them together. **Check:** The pairing is legible.
3. Fill gaps visually. In the book's optional nine-shade example, set 100/500/900,
   then 300/700, then 200/400/600/800. **Check:** Neighbors offer useful differences.
4. For neutrals, prioritize darkest text and subtle off-white surface endpoints;
   the central base matters less. **Check:** Both fit real content and surfaces.
5. Try the ramp in layouts, revise existing shades, and add shades sparingly.
   **Check:** Components reuse a bounded set rather than accumulating exceptions.

These numbers illustrate construction, not a replacement for existing naming.
Interpolation can start a ramp; arithmetic alone cannot approve it.

## 4. Keep extremes colorful — pp. 152–157

**Diagnose:** HSL shades approach white/black and lose apparent colorfulness.
**Decide/action:** Consider increasing saturation toward the light/dark ends;
inspect large surfaces where small differences become noticeable. This cannot
restore color at pure white or black, and saturation may already be at maximum.

Equal HSL lightness does not imply equal perceived brightness: yellow looks
brighter than blue. The book's wheel has brighter neighborhoods near yellow,
cyan, and magenta (60°/180°/300°), and darker ones near red, green, and blue
(0°/120°/240°). Small shifts toward these neighborhoods can supplement lightness
changes without washing out the color. For example, shift yellow's darker shades
toward orange for a richer result. **Check:** The family stays recognizable;
the book suggests keeping shifts within roughly 20–30°, not enforcing a law.

Treat this as a visual tuning heuristic, not a contrast calculation or a claim
that hue rotation always preserves intensity. Do not apply HSL saturation rules
numerically to another color space.

## 5. Give neutrals a coherent temperature — pp. 158–160

**Diagnose:** Strictly unsaturated greys feel disconnected from the intended mood.
**Decide/action:** Add blue for cooler neutrals, yellow/orange for warmer ones.
Choose subtle or stronger tint deliberately. In HSL, extremes may need more
saturation than middle shades to maintain the perceived temperature.
**Check:** Text, panels, and near-white backgrounds feel related without becoming
unwanted accents; neutral does not require zero saturation.

## 6. Balance contrast with visual priority — pp. 162–165

**Diagnose:** White text requires a dark fill that makes a minor badge too loud.
**Decide/action:** Flip to dark colored text on a pale tint. If secondary text on
a dark panel approaches white and loses distinction from primary text, try a
nearby brighter hue, such as blue toward cyan, then measure again.
**Check:** Both text levels remain readable and distinguishable, and the panel
or badge does not become the unintended focal point. Hue adjustment is a
candidate solution, never proof of adequate contrast.

## 7. Carry meaning beyond color — pp. 166–168

**Diagnose:** Red/green metrics or differently colored graph lines are ambiguous
without hue perception. **Decide/action:** Pair changes with direction icons and
explicit wording; pair series with identifiers. The book also proposes stronger
light/dark differences rather than hue differences alone.
**Check:** Users can identify the status or series without knowing its color.

**Implementation safeguard:** Add direct labels, distinct markers, or line
patterns where needed; grayscale differentiation alone is not sufficient proof.
An arrow communicates direction, not necessarily whether a change is desirable.
Expose meaningful wording to assistive technology; preserve form labels,
interaction semantics, keyboard access, and visible focus.

## Current primary-source correction: text contrast

[W3C, Understanding WCAG 2.2 SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
corrects the book's inaccurate large-text size boundary:

- Normal text requires at least **4.5:1**; large text requires at least **3:1**.
- Large text is at least **18pt regular or 14pt bold**, not a general CSS-pixel
  cutoff. Use the actual size and weight when selecting the threshold.
- Do not round a failing ratio upward. Evaluate the foreground/background colors
  from styles or the user agent, accounting for the actual background, rather
  than sampling anti-aliased letter edges. Thin fonts may need extra margin.
- Placeholder, hover, and focus text are included. SC 1.4.3 has specific exceptions
  for inactive controls, incidental/decorative text, and logotypes; secondary
  importance is not an exception, nor is ordinary branded interface text.

Measure actual rendered pairings across the affected themes and states. Neither
these text ratios nor the book's brightness illustration establishes complete
WCAG compliance: non-text contrast, color-independent meaning, focus, semantics,
and other applicable requirements need their own evaluation.
