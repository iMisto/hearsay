---
name: refactoring-ui-color
description: >
  Use when choosing UI colors, building reusable shade ramps, fixing text on
  colored surfaces, or making status and chart colors understandable; triggers
  include "refine this palette", "make these colors accessible", and
  "apply Refactoring UI color guidance".
---

# Refactoring UI: Color

Build a finite, role-driven palette that works in actual interfaces, not just a
row of swatches. This skill distills Adam Wathan and Steve Schoger's *Refactoring
UI*, “Working with Color,” PDF pp. 137–170; it is not a color-science course or a
complete accessibility audit.

## When to use

- Primary actions, neutral surfaces, or semantic states lack consistent shades.
- Light and dark variants look muddy, washed out, or unrelated.
- Colored panels have unreadable text or compete with the main action.
- Status, metrics, or chart series depend on hue alone.
- Do not replace a functioning design system simply to adopt the book's palette.

## Core mental models

- **Roles before hues:** neutrals do most interface work; primary colors guide
  actions; accents communicate emphasis, states, and categories.
- **A palette is a constrained toolset:** define reusable ramps rather than
  generating a new lighter or darker variation at each callsite.
- **Equal numbers are not equal appearances:** HSL lightness is not perceived
  brightness, and equally spaced values need not produce balanced shades.
- **Contrast and hierarchy must coexist:** a quiet message can use dark colored
  text on a pale tint rather than a large, attention-grabbing dark surface.
- **Color reinforces meaning:** labels, icons, shapes, or patterns carry the
  information even when hue differences disappear.

## Procedure

1. **Read the existing system.** Use file-reading and search tools to locate
   palette tokens, semantic assignments, supported themes, and representative
   components. Preserve the project's color model and naming, including OKLCH
   when already used. **Done when:** reusable tokens and actual palette gaps are
   identified without proposing a parallel system.
2. **Inventory roles.** List neutral text/surfaces/controls, primary actions,
   and needed status/category accents. Treat the book's roughly 8–10 neutrals
   and 5–10 shades per chromatic family as starting heuristics, not quotas.
   **Done when:** every proposed family has a concrete use and accents are bounded.
3. **Build base, edges, then intermediates.** For a new chromatic ramp, choose a
   plausible button base; choose dark text and pale background endpoints in an
   alert; fill gaps by visual compromise. For neutrals, start with text and
   off-white surface endpoints. **Done when:** the finite ramp supports those
   uses and fits existing token conventions.
4. **Tune in context.** Inspect a form, button, panel, and alert using the ramp.
   If HSL variants fade at the ends, consider saturation adjustments; if needed,
   try small hue shifts rather than lightness alone. Keep neutral temperature
   coherent. **Done when:** useful neighboring shades remain distinguishable and
   extreme shades still belong to their family on the intended surfaces.
5. **Resolve contrast without distorting hierarchy.** Measure actual text and
   background pairs. Try dark-on-pale before making a secondary badge very dark;
   try a brighter neighboring hue for secondary text on a dark colored panel.
   **Done when:** relevant pairs meet the applicable text threshold and secondary
   elements remain visually secondary.
6. **Make meaning redundant.** Add readable status wording and, where helpful,
   icons; distinguish graph series with labels or patterns as well as color.
   **Done when:** status and series identity are understandable without hue, with
   semantics, form labels, keyboard operation, and visible focus preserved.

## Reference

Read [Working with color](references/working-with-color.md) for all seven chapter
principles, palette examples, page provenance, and separate current WCAG guidance.

## Pitfalls

- Do not mandate HSL migration, mistake HSB brightness for HSL lightness, or claim
  browsers support only HSL. Translate the book's visual reasoning to the project.
- Do not treat an attractive swatch, grayscale preview, or hue shift as a contrast
  measurement; do not add near-duplicate shades instead of repairing the ramp.
- Do not equate an upward trend with success without checking what the metric means.

## Verification

Show representative rendered uses and a finite role-to-token mapping. Record
measured text/background contrast with text size and weight, inspect hierarchy
and ramp continuity, and demonstrate non-color meaning. Apply the current
thresholds in the reference, not the book's erroneous size boundary. Report only
checks actually performed; text contrast alone does not establish WCAG compliance.
