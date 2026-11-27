# Hierarchy: make importance visible

Distilled from Adam Wathan and Steve Schoger, *Refactoring UI*, “Hierarchy is Everything,” PDF pp. 35–64. Page ranges below identify source discussions; examples are synthesized. The final section supplies present-day qualifications, not additional claims from the book.

## Rank before decorating (pp. 36–41)

**Diagnosis:** Everything attracts similar attention, so the user sees a wall of information rather than a next step. **Decision:** Rank what matters for the task into primary, supporting, and incidental content before changing layout. **Action:** Give those ranks visibly different emphasis. **Check:** The intended starting point and next-most-useful information are apparent without reading every item.

Size is only one lever. Oversized primary text and tiny supporting text often mean size is doing too much work. Try stronger weight for the primary item and softer color for supporting text while preserving comfortable sizes. The book suggests a small palette of roughly three emphasis colors and two text weights: normal around 400–500, stronger around 600–700, depending on the face. Weights below 400 can suit large display text but are often fragile at UI sizes. Treat these as starting points, not replacements for existing tokens.

## Reduce competitors, not just increase the winner (pp. 42–47)

Secondary text works by moving closer to its background in contrast, not by always becoming gray. On a colored panel, select a solid foreground related to the background hue, then tune lightness and saturation. Gray can look disconnected; translucent white can look washed out or disabled and lets an image or pattern interfere with letterforms. Check the actual foreground/background combination rather than its appearance on a neutral swatch.

If an active navigation item still disappears after emphasis, soften inactive items instead of making the active item increasingly loud. If a sidebar competes with the work area, removing its filled background may help more than adding decoration to the main panel. Check that secondary content remains readable and discoverable.

## Clarify data without mechanically labeling everything (pp. 48–52)

These rules concern **displayed data, not form-control labels**:

- If format identifies a value, a repeated type label may add noise: an email address often explains itself. If context explains the relationship, a department below an employee name may not need “Department.” Retain labels when ambiguity remains, such as multiple prices or contact numbers.
- If context alone is insufficient, merge the explanation with the value: “8 seats remaining” is a single meaningful unit, easier to emphasize than a separate label/value pair.
- If similar dashboard metrics need distinct names, retain labels and usually emphasize the values; reduce label size, weight, or contrast modestly.
- If users search by attribute, reverse that emphasis. On technical specifications, “Battery capacity” may be the scan target, not the numeric value. Give the label a slightly stronger treatment without making the answer hard to read.

**Check:** A user can identify the value’s meaning and find the attribute they came for without guessing.

## Separate structural rank from visual weight (pp. 54–59)

An application’s page title may be semantically its main heading yet visually supportive. Keep the correct heading structure and style the title for its task importance rather than accepting browser heading sizes. Some redundant section headings can be visually hidden while remaining available to assistive technology; do not hide necessary orientation.

Visual weight also depends on filled area. A solid icon beside text may dominate despite sharing its dimensions. Softer icon contrast can rebalance it. Conversely, a pale one-pixel border may become clearer by increasing thickness rather than darkening it into a harsh divider. Check the combined composition, not each element in isolation.

## Rank actions before choosing their treatment (pp. 60–62)

Most screens have one main action, a few alternatives, and occasional utilities. Use strong filled treatment for the primary action, quieter outlined or softly filled treatment for secondary actions, and unobtrusive link-like styling for tertiary actions. Check that the likely next step is obvious while alternatives remain findable.

A destructive action need not dominate merely because it is destructive. It can be secondary or tertiary in the surrounding workflow; in a confirmation context where destruction is the main decision, stronger danger styling can become appropriate. Preserve clear consequences and the product’s safety behavior. The book’s “semantics” here concerns action meaning versus prominence, not permission to replace native controls or erase warnings.

## Present-day qualifications and verification

- Reduced contrast must still meet applicable text and non-text contrast requirements. Do not make enabled actions look disabled or use color alone to identify state or danger.
- Preserve visible form labels, accessible names, semantic headings, keyboard operation, and focus indicators. Link-like appearance does not turn an action into navigation.
- The book says icon weight cannot change; modern icon sets may provide stroke or weight variants. Use an existing suitable variant where available rather than assuming color is the only option.
- Review the actual rendered screen: first-glance priority, label/value interpretation, accessible interaction, and destructive-action clarity must all survive the quieter styling.
