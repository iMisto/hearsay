# Finishing touches

Source: Adam Wathan and Steve Schoger, *Refactoring UI*, PDF pp.219–248;
substantive guidance pp.220–246. Apply these after hierarchy, spacing, and
readability work; decoration is not a substitute for them.

## 1. Supercharge the defaults — pp.220–222

**Diagnose:** The page works but feels generic. **Decide:** Improve an element
already serving the content before adding another visual object.

A list can replace conventional bullets with checkmarks, arrows, or relevant
symbols such as locks for security features. Testimonial quotation marks can
become larger, colored visual accents. Links can gain a deliberate color and
weight, or an expressive underline. Checkboxes and radio buttons can use the brand
palette for their selected state; a modest color change may be enough without
redesigning the control.

**Check:** Existing elements feel more intentional, yet the list remains easy to
scan, links remain recognizable, and selected and unselected controls are clear.
Do not introduce meaningless iconography merely to fill space.

## 2. Add color with accent borders — pp.224–226

**Diagnose:** A sound composition needs a small point of distinction, but custom
illustration would add cost or clutter. **Decide:** Use a simple accent in a place
that already has structural meaning.

Possible placements include a card's top edge, an active navigation item, the
side of an alert, a short line below a heading, or the top of the whole layout.
These need no elaborate graphic treatment. Select a few relevant placements;
applying accents everywhere removes their ability to guide attention.

**Check:** The accent emphasizes the intended section or state rather than
competing with the primary action; repeated uses have consistent meaning.

## 3. Decorate your backgrounds — pp.228–232

**Diagnose:** Strong typography and spacing still leave large regions monotonous.
**Decide:** Change a supporting background without weakening the content.

A different background color can emphasize one panel or distinguish page
sections. A gentle gradient can add energy; the book recommends nearby hues,
roughly within 30 degrees, as a practical starting point rather than a universal
color rule. If a flat color suffices, stop there.

A low-contrast repeating pattern adds texture. It need not cover the entire
surface: a repeat along one edge can establish character with less noise. Another
option is a localized geometric shape, a fragment of a pattern, or a restrained
illustration such as a simplified map. Keep these quiet enough that text remains
the foreground rather than making users filter out decoration.

**Check:** Read the actual content at narrow and wide sizes. Patterns, gradients,
and positioned graphics must not create busy patches behind labels or actions.

## 4. Don't overlook empty states — pp.234–236

**Diagnose:** A screen is polished only with populated sample data, while a new
user encounters a blank table or meaningless controls. **Decide:** Treat the
first-use experience as a primary design state.

Explain the purpose and emphasize a real next action, such as creating the first
project. An appropriate illustration can attract attention, but it supports the
instruction rather than replacing it. Consider withholding tabs, filters, or
other supporting controls that truly cannot do anything before content exists.
This makes the first meaningful action more prominent than unused scaffolding.

**Check:** Open the screen with no user content and follow its call to action.
The destination must work, and the resulting populated state must restore useful
supporting controls.

## 5. Use fewer borders — pp.238–241

**Diagnose:** Repeated outlines and dividers make a page look busy. **Decide:**
Separate groups with the quietest effective cue.

A subtle box shadow can outline a surface with less distraction, especially when
its fill differs from the surrounding background. Adjacent background colors may
provide all the separation required; if both fill and border distinguish the same
regions, try removing the redundant border. Extra space between groups can
separate them without adding any new visual element.

**Check:** Remove one redundant treatment at a time and verify that grouping and
control boundaries remain understandable. Fewer borders is a means to clarity,
not a numerical target or a demand to replace every line with a shadow.

## 6. Think outside the box — pp.242–246

**Diagnose:** A conventional component layout obscures useful information.
**Decide:** Preserve its role while exploring richer presentation.

A dropdown's floating surface can contain sections, columns, explanatory text, or
icons instead of an undifferentiated vertical list. Choose the arrangement that
helps users locate the real actions; more columns are not inherently better.

Related table fields can share a cell with internal hierarchy when they do not
need independent sorting. Images or meaningful color can enrich actual data
instead of forcing everything into plain text. Keep separate columns when their
independent comparison or sorting matters.

A prominent radio group can become a set of selectable cards, giving users room
to understand options without changing the one-of-many choice. These examples
challenge visual conventions, not the underlying interaction contract.

**Check:** People can still locate an action, compare the relevant data, and
understand which single option is selected without relying on appearance alone.

## Present-day safeguards

- Retain list, link, table, and form semantics, accessible names, labels, keyboard
  operation, and visible focus. Prefer existing accessible control implementations;
  custom paint is not a reason to replace native behavior with clickable boxes.
- A richer dropdown may be navigation, a command menu, or a selection control:
  preserve the appropriate semantics and keyboard behavior for its actual role,
  not one generic menu pattern. Selectable radio cards still need radio-group
  behavior, including keyboard selection and a programmatic selected state.
- Do not hide filters needed to recover from zero search results. Distinguish
  first-use emptiness from filtered-out content, loading, errors, or lack of
  permission; each needs a truthful explanation and applicable recovery action.
- Preserve necessary control boundaries and focus indicators when reducing
  borders. Measure content contrast over decorative backgrounds and use more than
  color alone for active states, alerts, and data meaning.
- Richer tables and cards must show genuine data and available functions. A
  polished empty state must not imply that a disabled or nonexistent flow works.
