---
name: refactoring-ui-polish
description: >
  Use when asked to polish an interface, improve elevation or shadows, fix photo
  and icon presentation, design useful empty states, or add restrained finishing
  touches after hierarchy and layout work. Applies Refactoring UI guidance to
  depth, images, backgrounds, and component presentation without sacrificing
  accessibility or real product behavior.
---

# Refactoring UI Polish

Make an already understandable interface feel intentional through meaningful depth,
well-chosen imagery, and restrained detail. This is not a decoration-first rescue
for unclear hierarchy, broken layout, or missing functionality. Reuse the project's
design system, assets, and interaction conventions before introducing new ones.

## When to use

- Buttons, menus, dialogs, or draggable items have inconsistent visual elevation.
- Photography competes with text, icons look awkward, or uploads disrupt the layout.
- A sound page feels unfinished, excessively boxed-in, or neglected when empty.
- A familiar component needs richer presentation without changing its meaning.
- Do not use polish to disguise unsupported features, inaccessible controls, or an
  unclear primary action; identify those prerequisites first.

## Mental models

- **Depth communicates position and state.** Choose where a surface sits before
  choosing its shadow; consistent lighting beats arbitrary effects.
- **Assets have an optical size.** Vector sharpness does not guarantee appropriate
  detail, and a tiny full-screen screenshot rarely explains a product.
- **Content varies; the design must survive it.** Evaluate actual crops, uploads,
  background extremes, and empty states rather than one attractive mockup.
- **Improve existing elements before adding ornaments.** An accent, grouping gap,
  or better selected state often does more than another decorative component.
- **Visual freedom is not behavioral freedom.** A selectable card is still a radio
  option; a richly styled table still needs understandable data relationships.

## Procedure

1. **Establish the baseline.** Read the relevant UI and design-system definitions;
   inspect the rendered page with real content. Identify the primary action and
   existing shadow, color, icon, and control conventions. **Complete when:** the
   page's hierarchy is understandable and the polish target is explicitly named.
2. **Give depth a purpose.** Map raised, inset, floating, pressed, and dragged
   surfaces to existing elevation choices. Use restrained light cues or overlap
   only where they clarify those relationships. **Complete when:** default and
   interactive states show a coherent depth order without obscuring content.
3. **Fit assets to their job.** Choose production-quality photos and appropriately
   detailed icons; crop screenshots to explain a real feature. Check actual upload
   shapes and text-over-image variants. **Complete when:** assets remain clear at
   their rendered size, intended content survives cropping, and contrast is measured.
4. **Add the smallest useful finish.** Improve existing bullets, links, selection
   states, or accents; try spacing or backgrounds before more borders. Design a
   first-use empty state around a real next action. **Complete when:** decoration
   supports the primary content and the empty-state action reaches its actual flow.
5. **Exercise the result.** Inspect representative narrow and wide layouts, bright
   and dark images, unusual uploads, no-content and populated states, and keyboard
   interaction. **Complete when:** no clipping, lost controls, unreadable text,
   misleading imagery, or broken state transitions remain in the exercised cases.

## References

- [Creating depth](references/creating-depth.md): light, elevation, two-part
  shadows, flat depth, and overlapping layers — PDF pp.171–198.
- [Working with images](references/working-with-images.md): asset quality,
  text contrast, intended sizes, and user uploads — PDF pp.199–218.
- [Finishing touches](references/finishing-touches.md): defaults, accents,
  backgrounds, empty states, fewer borders, and richer components — PDF pp.219–248.

## Pitfalls and verification

Do not stack every treatment, scale up a small icon merely because it is SVG, or
assume a translucent overlay guarantees readable text. Never remove necessary
labels, focus indicators, boundaries, sorting, or recovery actions to simplify a
composition. Report the actual variants and interactions inspected; distinguish
measured contrast and observed behavior from untested assumptions.

The references synthesize Adam Wathan and Steve Schoger's *Refactoring UI*.
Sections labeled **Present-day safeguards** are application qualifications, not
claims that the book specifies modern accessibility or product-integrity checks.
