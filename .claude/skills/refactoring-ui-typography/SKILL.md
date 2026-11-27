---
name: refactoring-ui-typography
description: >
  Use when asked to improve UI typography, choose a type scale or font, fix hard-to-read
  paragraphs, align mixed-size text or numeric tables, or review text-heavy interfaces.
  Applies Refactoring UI's typography principles to concrete review findings and changes.
---

# Refactoring UI Typography

Make interface text readable, consistent, and easy to scan without making every label
compete for attention. Use the project's existing type tokens and approved fonts first;
this skill does not replace a design system or supply a complete accessibility audit.

## When to use

- “Review this typography,” “make this table easier to scan,” or “fix this text layout.”
- Inconsistent sizes, crowded paragraphs, drifting baselines, noisy links, or weak font choices.
- For whole-page composition or color-system design, keep this review limited to text decisions.

## Mental models

- A small, useful scale beats either arbitrary sizes or mathematically pure but impractical ratios.
- Readability is a relationship between the actual font, size, line length, and line-height.
- Align to what readers track: text baselines, reading direction, and comparable numeric positions.
- Emphasis is contextual: a prose link needs distinction; a link-filled list needs prioritization.
- Font and spacing heuristics are starting points, not accessibility guarantees.

## Procedure

1. **Inspect real text and constraints.** Read the existing typography tokens and relevant
   components with available file tools; inspect the rendered surface with available browser
   tools. Include long content, headings, small labels, numbers, and links. Identify the actual
   loaded font and weights rather than trusting only the declared family.
   **Complete when:** a short inventory names text roles, current tokens, rendered font, and
   concrete problem locations; unavailable runtime evidence is explicitly marked.
2. **Consolidate the scale and assess the font.** Map each role to the existing scale before
   adding sizes. Prefer small increments for small UI text and larger increments for display.
   Inspect nested computed sizes for accidental relative-size multiplication. Judge candidate
   fonts at their intended size, not from a display specimen or their number of weights alone.
   **Complete when:** a role-to-token table identifies retained sizes, proposed changes,
   justified exceptions, and the chosen font's small-text behavior.
3. **Tune reading comfort as a pair.** Adjust paragraph measure and line-height together;
   keep prose narrower than surrounding images when useful. Check small text and wrapping
   headings separately instead of applying one line-height everywhere.
   **Complete when:** long paragraphs and multiline headings have been inspected at narrow
   and wide layouts in the actual font, with no clipped lines or accidental overflow.
4. **Align and emphasize for the reading task.** Use shared baselines for mixed-size text,
   reading-direction alignment for prose, and comparable numeric alignment for tables.
   Reserve centered text for short blocks; review tracking for display and all-caps text.
   Distinguish inline links without making every link in a dense interface equally loud.
   **Complete when:** before/after findings show clearer scanning while link identification,
   semantic headings, form labels, keyboard access, focus, and contrast remain intact.
5. **Deliver a bounded review.** For each issue report location, diagnosis, proposed token or
   treatment, rationale, and observed result. Separate source heuristics from accessibility
   requirements and unresolved evidence; do not call an unrendered recommendation verified.
   **Complete when:** the review includes the role table, prioritized changes, inspected
   content/states, and any remaining limitations.

## Chapter reference

Read [Designing text](references/designing-text.md) for all eight topics: type scale and
units; font selection; line length; baselines; proportional line-height; contextual links;
reading/numeric alignment and justification; display/all-caps letter-spacing.

## Pitfalls

- Replacing an established scale merely to match a book example.
- Treating `em` as universally bad, `px` as inherently zoom-proof, or fractional sizes as invalid.
- Inferring quality from popularity, weight count, or a headline-only font specimen.
- Centering prose that becomes long after localization, or hiding links behind hover alone.
- Tightening line-height or tracking until accents, scripts, or user text spacing collide.

## Verification

Inspect the actual font and representative long content, not just a polished short example.
Exercise supported narrow/wide layouts, enlarged text or zoom, applicable reading directions,
and keyboard link focus; check line wrapping, clipping, baseline relationships, numeric
comparison, and link discoverability. Preserve existing contrast requirements and meaningful
markup. Record only observed checks; this skill's numeric examples are not compliance limits.

Source: Adam Wathan and Steve Schoger, *Refactoring UI*, “Designing Text,” PDF pp. 101–136.
