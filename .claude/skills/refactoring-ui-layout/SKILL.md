---
name: refactoring-ui-layout
description: >
  Use when a screen feels crowded, everything competes for attention, actions
  lack hierarchy, spacing obscures groups, or content widths and responsive
  sizing feel wrong. Respond to “fix the visual hierarchy,” “clean up this
  layout,” or “make this screen less cramped” by ranking priorities before
  adjusting emphasis, grouping, and space.
---

# Refactoring UI: Hierarchy and Layout

Make a screen communicate what matters and which elements belong together.
This skill covers information/action hierarchy, spacing, width allocation, and
responsive proportions—not a full typography or color-system redesign. Reuse
existing project components and tokens before introducing new visual rules.

## When to use

- Important content or the main action disappears among equally loud neighbors.
- A dashboard, form, or settings screen feels crowded or hard to scan.
- Labels, headings, and values compete instead of explaining one another.
- A grid stretches content unnecessarily or breaks at intermediate widths.
- Narrow layouts feel like scaled-down desktop screenshots.
- Do not use visual simplification to remove necessary information or safety steps.

## Core mental models

- **Importance is relative:** quiet competitors before making the winner louder.
- **Hierarchy has several controls:** size, weight, contrast, filled area, and space.
- **Structure is not styling:** preserve semantics while tuning visual prominence.
- **Space conveys relationships:** outside-group gaps should exceed inside-group gaps.
- **Width follows content:** available space and grid columns are options, not obligations.
- **Responsive design is recomposition:** parts need not shrink in the same proportion.

## Operating flow

1. **Inspect and rank.** Read the relevant screen/components and existing design
   tokens with available file tools; inspect the rendered surface when available.
   Identify the user task, main information, main action, support, and utilities.
   **Complete when:** there is an explicit priority order before layout changes.
2. **Fix competition first.** Use modest weight, color, and size differences;
   soften competing backgrounds or icons before enlarging the focal element.
   Keep primary/secondary/tertiary actions visually distinct without hiding risk.
   **Complete when:** the intended entry point and next action stand out at a glance.
3. **Clarify meaning.** Remove only redundant displayed-data labels, combine
   context with values where clearer, and emphasize labels when users search by
   attribute. Style headings independently of semantic rank; preserve form labels.
   **Complete when:** values remain interpretable and heading/control semantics intact.
4. **Allocate space.** Start with generous spacing, then constrain to the task.
   Use existing scale steps, content-appropriate widths, and stronger between-group
   gaps. Choose density intentionally; avoid stretching forms merely to fill a grid.
   **Complete when:** every group is unambiguous and each width has a content reason.
5. **Adapt parts independently.** Decide what stays stable, flexes, caps at a
   maximum width, or stacks. Tune headings and component padding separately rather
   than shrinking everything uniformly; retain narrow-screen fallbacks.
   **Complete when:** narrow, intermediate, and wide layouts retain priority and fit.
6. **Verify the actual surface.** Inspect rendered layouts with representative
   content; exercise keyboard/focus access and any affected action flow. If only
   a static design is available, state that interaction remains unverified.
   **Complete when:** the checks below have observable results, with limits stated.

## References

- [Hierarchy](references/hierarchy.md): emphasis, colored-surface text, labels,
  semantic headings, icon/border weight, action ranking, destructive contexts.
- [Layout and spacing](references/layout-and-spacing.md): density, nonlinear scales,
  width/columns, grid exceptions, independent sizing, and unambiguous grouping.

## Pitfalls and verification

- Muted does not mean unreadable or disabled: check actual text/control contrast.
- Link-like styling does not change action semantics; retain keyboard and focus access.
- Destructive actions may be visually secondary, but consequences must remain clear.
- Form labels are not expendable; verify each label still identifies its control.
- Check group membership both vertically and horizontally, including wrapped content.
- Inspect narrow, intermediate, and wide widths for clipping, width jumps, wasted
  stretching, long content, and priority reversal; include enlarged-text behavior.
- Do not impose a new scale or exact book pixel values on an established system.

## Provenance

Synthesized from Adam Wathan and Steve Schoger, *Refactoring UI*, “Hierarchy is
Everything” (PDF pp. 35–64) and “Layout and Spacing” (pp. 65–100). References mark
source guidance separately from present-day accessibility and platform qualifications.
