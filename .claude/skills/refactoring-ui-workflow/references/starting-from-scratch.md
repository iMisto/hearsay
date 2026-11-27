# Starting from Scratch

Source: *Refactoring UI*, Adam Wathan and Steve Schoger, PDF pp. 7–34.
The chapter's substantive guidance runs through p. 32; the remaining pages are transitions.
The rules below synthesize the source rather than reproduce its wording.

## Start from a feature, not an empty application shell — pp. 8–10

**Diagnosis:** debating sidebar versus top navigation, logo position, or container width before knowing what people will do.
**Decision:** design one real task first. An application is a collection of capabilities; their content and relationships provide evidence for its shell.
**Action:** identify the task's necessary inputs, action, and result. For a journey-search feature, start with origin, destination, travel dates, and search—not a speculative navigation system.
**Check:** the feature is understandable on its own. Revisit the shell when several actual features reveal navigation needs; some products need very little shell at all.

For an existing application, this does not require removing its navigation. Work inside established conventions unless the task supplies evidence for changing them.

## Match fidelity to the question — pp. 12–14

**Diagnosis:** selecting a typeface, icon, or shadow while the arrangement is still uncertain.
**Decision:** use a medium that makes fiddly detail difficult. Broad pen strokes or coarse blocks encourage structural alternatives instead of premature polish.
**Action:** compare distinct layouts quickly. When increasing fidelity, first work in grayscale: let spacing, size, and tonal contrast establish emphasis before adding color.
**Check:** a reader can identify the main action and content groups without a brand hue doing all the work.

Low fidelity is a means to move into real implementation sooner, not a deliverable to perfect indefinitely. Once a sketch answers its question, retain only useful decisions and discard it; static screens cannot prove behavior.

## Cycle between design and working behavior — pp. 16–19

**Diagnosis:** trying to settle every feature interaction and edge case in advance.
**Decision:** design a simple useful version, build it, observe problems, refine it, and repeat for the next feature. Abstract planning is poor at predicting dense lists, conflicting calendar events, or exactly where a form error belongs.
**Action:** test representative content in the usable interface. Expect implementation to uncover complexity; use it to inform the design rather than defend the original mockup.
**Check:** the current feature actually works before its design is treated as settled.

Be conservative about what the UI promises. An attachment area on a comment composer implies file handling; if that dependency is unavailable, it can hold up an otherwise useful comment feature. Where scope permits, ship text comments first and design attachments when they can be delivered. Do not replace real behavior with decorative controls or call speculative interactions implemented.

### Concrete feature-brief output

Record these fields before polishing:

- **Task and audience:** who needs to accomplish what?
- **Required content/inputs:** what does this task need, and what is optional?
- **Primary action and outcome:** what real state changes or result follows?
- **Required states:** initial/empty, pending, success, failure, and relevant content extremes.
- **Dependencies and evidence:** what exists, what needs implementation, what is uncertain?
- **Boundary:** approved non-goals and capabilities the interface must not imply.
- **Next observable check:** the scenario that will demonstrate a useful working slice.

This brief is an operational synthesis. “Smallest useful” is not permission to silently remove requested functionality.

## Make personality concrete — pp. 20–26

**Diagnosis:** a vague instruction such as “more professional” produces unrelated cosmetic changes.
**Decision:** choose a coherent direction using audience expectations and four levers:

- **Type:** serif forms can suggest a classic or elegant tone; rounded sans forms can feel playful; a neutral sans lets other elements carry character.
- **Color:** the book illustrates familiar blue, luxurious gold, and playful pink. Treat these as contextual associations, not reliable laws of human response. Color psychology alone is not a practical selection method.
- **Radius:** subtle rounding can feel neutral, generous rounding playful, and square corners formal. Avoid arbitrary mixing that makes the interface feel inconsistent.
- **Language:** impersonal wording can feel official; conversational wording can feel approachable. Copy matters as much as visual decoration.

**Action:** if direction is unclear, inspect sites the intended audience already uses. Borrow a suitable level of formality, not a competitor's identity.
**Check:** type, color, corners, and wording support the same intent. Existing component roles may justify different radii; consistency means an understandable system, not one radius everywhere.

## Restrict choices, then eliminate — pp. 28–32

**Diagnosis:** repeated debates over nearly indistinguishable values.
**Decision:** select from a small, meaningfully different set. The book's examples include a prepared set of roughly 8–10 color shades and a restricted type scale, not mandatory counts for every product.
**Action:** for an icon scale such as 12, 16, 24, and 32, compare 16 with 12 and 24. If the middle wins, stop; if an outer value wins, recenter the comparison there. Apply the same reasoning to other ordered scales.
**Check:** alternatives are distinguishable and the choice addresses the actual composition.

Reuse systems for font size/weight, line height, color, margins, padding, width/height, shadows, radii, border widths, and opacity. Do not invent them all upfront: reuse project tokens first and add constraints when recurring decisions justify them. The aim is to avoid deciding the same small question repeatedly.

## Present-day safeguards

Keep semantic structure, explicit labels, keyboard/focus access, and sufficient contrast. Color may remain necessary for evaluating meaningful states even during grayscale exploration. Validate implementation and accessibility separately from visual coherence; neither follows automatically from these book heuristics.
