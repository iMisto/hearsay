# Designing text

Distilled from Adam Wathan and Steve Schoger, *Refactoring UI*, “Designing Text,”
PDF pp. 101–136. Page ranges below follow the extracted PDF's page comments.
The rules synthesize the source; the final safeguards qualify it for present-day use.

## 1. Establish a practical type scale — pp. 102–107

**Diagnose:** Near-identical sizes accumulate and every new component requires another
size decision. **Decide/action:** Reuse an existing scale, or select a limited set with
fine increments at small sizes and coarser increments for large headlines. The book's
illustrated example is 12, 14, 16, 18, 20, 24, 30, 36, 48, 60, and 72 CSS pixels;
it is a starting palette, not a required system or minimum-readable-size standard.

Modular ratios can suit long-form content but often omit useful intermediate UI sizes.
A tighter ratio may simply approximate the choices already needed. If using a ratio,
make deliberate token choices rather than proliferating calculated fractions; the book
recommends rounding to reduce rendering differences. **Check:** each size serves a role,
and scale gaps do not force awkward substitutions.

Nested `em` font sizes multiply: a 1.2em child of an 18px parent becomes 21.6px, regardless
of the intended token. Use root-relative `rem` or controlled `px` values where stable
scale membership matters. **Check:** inspect computed sizes in nested contexts, not just
stylesheet values. This concern does not prohibit `em` for intentional relative sizing
or text-relative widths.

## 2. Choose fonts for their job — pp. 108–112

**Diagnose:** A font looks attractive in a specimen but tiring in controls or body copy.
**Decide/action:** A neutral sans-serif or familiar system family is a low-risk UI choice.
Check intended purpose: display faces often use tighter spacing and smaller x-heights;
small-text faces tend toward more open spacing and taller lowercase letters. Avoid
condensed, short-x-height display faces for the main small UI text.

Many available weights can help shortlist families. The book suggests roughly five
weights, or ten styles including italics, but explicitly treats this as a heuristic.
Popularity can narrow unfamiliar categories such as expressive serifs. Inspect type
choices on well-designed sites to discover alternatives and develop judgment.
**Check:** compare actual text at production sizes and needed weights; neither popularity
nor style count proves quality. Directory counts and rankings are time-sensitive, not
stable selection rules.

## 3. Control paragraph measure — pp. 114–116

**Diagnose:** Readers lose their place across an expansive content area. **Decide/action:**
Start near 45–75 characters per line; the book offers roughly 20–35em as a convenient
width starting point. These are approximate reading heuristics, not equivalent units or
hard limits. Some wider settings work, but require deliberate inspection. Keep paragraph
width constrained even when an image or other component needs the full content width.
**Check:** inspect real wrapping with the selected font, language, and viewport rather
than assuming a width token guarantees a character count.

## 4. Align mixed sizes by baseline — pp. 118–120

**Diagnose:** A title and nearby small action text feel vertically disconnected despite
being centered in the same row. **Decide/action:** Align their typographic baselines;
readers already perceive this common reference. The mismatch is especially obvious
when differently sized text is close together. **Check:** inspect the rendered glyphs
side by side, not only the centers of their boxes. This rule concerns related text,
not a universal replacement for centering icons or other non-text elements.

## 5. Couple line-height to length and size — pp. 122–125

**Diagnose:** Readers repeat or skip lines, or wrapped headings look disconnected.
**Decide/action:** Longer lines generally need more vertical separation; smaller text
also benefits from proportionally more line-height. Large headings can often use a
tighter ratio. The book illustrates about 1.5 for narrower text, up to 2 for wider text,
and about 1 for large headings: starting experiments, not fixed requirements.
**Check:** read a complete paragraph and inspect multiline titles with actual glyphs;
adjust both width and line-height instead of imposing one ratio on all roles.

## 6. Match link emphasis to context — pp. 126–127

**Diagnose:** Either prose links disappear or a link-heavy interface shouts everywhere.
**Decide/action:** Make inline prose links visibly identifiable. In dense navigation or
lists, quieter weight or tonal differences can establish hierarchy without coloring
all links brightly. The source proposes hover-only changes for ancillary links;
apply the discoverability safeguards below rather than hiding essential affordances.
**Check:** readers can identify links and distinguish important actions without guessing.

## 7. Align for reading and comparison — pp. 128–131

**Diagnose:** Paragraph starts jump around or numeric magnitudes are hard to compare.
**Decide/action:** Align prose with its language's reading direction. Center headlines
or short independent blocks; beyond roughly two or three lines, prefer directional
alignment. If a centered group has one overlong item, shorten it only when meaning is
preserved. Right-align comparable numeric columns; consistent precision helps decimals
line up. Right edges alone do not align decimal points with varying precision or suffixes.

For a deliberate print-like treatment, justification can work with hyphenation to reduce
word-spacing holes. Directional alignment remains a sound alternative. **Check:** review
long/localized text, actual numeric formats, and language-appropriate hyphenation; reject
awkward gaps instead of preserving justification at any cost.

## 8. Adjust tracking selectively — pp. 132–134

**Diagnose:** A large title feels loose, or all-caps labels are difficult to separate.
**Decide/action:** Trust default font spacing first. Slightly tighten a small-text family
when used for display; loosening a display family rarely makes it suitable for small UI
text. All-caps text loses the distinctive ascender/descender shapes of mixed case, so
additional tracking can improve separation. **Check:** inspect full words and wraps in
the actual face; stop before letters collide or labels become excessively spread out.

## Present-day safeguards and original diagnosis

Preserve semantics, labels, contrast, keyboard focus, and discoverability on touch as well
as pointer devices. Hover alone is insufficient. Keep browser zoom available and respect
user text preferences; root-relative sizes help only if the root policy cooperates.
Fractional CSS values are supported, not inherently defective. Font coverage, accents,
and scripts may require more leading than the book's headline example. Numeric and
reading heuristics above are not accessibility conformance thresholds.

**Example:** An invoice panel has a centered five-line note, an oversized display font in
its small table, and bright links in every row. Diagnose three separate problems, not
“wrong font size.” Keep the note directionally aligned within a narrower measure, use the
approved text face for table values, and reserve stronger link emphasis for the primary
action. Check a long translated note, mixed-length amounts with consistent precision,
and keyboard focus before calling the panel easier to read.
