# Working with images

Source: Adam Wathan and Steve Schoger, *Refactoring UI*, PDF pp.199–218;
substantive guidance pp.200–217. Asset quality and intended display size are part
of the design, not interchangeable implementation details.

## 1. Use good photos — pp.200–201

**Diagnose:** A well-arranged interface still looks unconvincing because its
photography has poor lighting, composition, or color. **Decide:** Source the real
image quality before committing to a photo-dependent composition.

For specific subjects, commission a skilled photographer; for generic needs,
select high-quality stock appropriate to the product. Equipment alone does not
provide the skills behind a good photograph. Do not perfect a mockup around ideal
placeholder images and assume quick replacement photos will have equivalent
composition or quality.

**Check:** Inspect production candidates in their actual crops and alongside the
real content; the design should not depend on an unavailable hero image.

## 2. Text needs consistent contrast — pp.202–206

**Diagnose:** White text disappears over highlights while dark text disappears in
shadows. **Decide:** Reduce variation behind the text instead of cycling through
text colors. Pick the least intrusive treatment that works across the image.

- **Overlay:** Darken with a black overlay for light text, or lighten with a white
  overlay for dark text. This changes the entire photograph, including areas
  that were already suitable, so assess the effect on the subject too.
- **Reduce contrast:** Bring the image's light and dark regions closer together
  for finer control. Adjust brightness afterward because reducing contrast also
  changes the overall impression of lightness.
- **Colorize:** Lower contrast, remove existing saturation, then apply a solid
  color using multiply blending. The resulting limited palette can support both
  text legibility and brand consistency; colorization itself is not proof of
  sufficient contrast.
- **Localized text treatment:** A broad, zero-offset, subtle text-shadow halo can
  improve the immediate backdrop while preserving more of the photo's dynamics.
  Combine it with some image contrast reduction rather than expecting a crisp
  directional shadow to fix the whole image.

**Check:** Evaluate every text line over its actual background region, including
responsive crops and replacement images. If no treatment is reliably readable,
put the text on a separate solid surface rather than sacrificing legibility.

## 3. Everything has an intended size — pp.208–213

**Diagnose:** An asset is technically sharp but visually chunky, noisy, or
unreadable. **Decide:** Match its level of detail to the rendered size.

Raster images lose definition when enlarged beyond usable source resolution.
Vector icons avoid pixelation but not optical mismatch: an icon designed around
16–24 px can look crude at several times that size because it lacks detail and
its strokes feel oversized. Use artwork intended for the larger role, or keep a
small icon near its designed size inside a larger colored shape.

The reverse also fails: detailed large icons or logos can collapse into fuzzy
shapes when reduced. Draw or select a simplified small-size variant, especially
for favicons, rather than relying on the renderer to discard detail intelligently.

A full-app screenshot squeezed into a small feature panel invites readers to
inspect text they cannot read. Capture a real smaller-screen layout and allocate
enough display space, or show a relevant partial screenshot without extreme
reduction. When only the broad composition matters, a simplified illustration
with unnecessary details removed and text represented abstractly can communicate
that composition without pretending the text is readable.

**Check:** Judge the asset at its final display size, not zoomed in in an editor.
The screenshot's intended feature should be recognizable; a small icon should
retain its distinctive silhouette.

## 4. Beware user-uploaded content — pp.214–217

**Diagnose:** Mixed aspect ratios destabilize a grid, or a pale uploaded image
merges into the page. **Decide:** Control the presentation boundary without
assuming control of the image itself.

For repeated thumbnails, a consistent container and centered, covering crop can
keep row structure predictable. The source uses a background image with
`background-size: cover`; the principle is controlled shape and size, not a
requirement to turn meaningful images into decorative backgrounds.

To stop similar image and page backgrounds bleeding together, use a subtle inward
shadow. An ordinary solid border can clash with image colors. If the shadow makes
the image feel too recessed, a translucent inward border provides a quieter
boundary. Ensure the chosen treatment actually renders above the image rather
than disappearing behind it.

**Check:** Try very wide, very tall, light-edged, dark-edged, and off-center-subject
uploads. Containers should stay stable and boundaries visible without destructive
cropping of essential content.

## Present-day safeguards

- Preserve image semantics and useful alternative text. For meaningful images,
  an image element with contextual `object-fit: cover` can provide cropping;
  prefer `contain` or natural proportions where showing the whole document,
  product, diagram, or person matters. Support an appropriate focal crop where
  needed rather than blindly centering every subject.
- Measure rendered contrast, not overlay opacity. As a common WCAG AA target,
  normal text needs 4.5:1 and large text 3:1; inspect the worst local backgrounds,
  not an average image color. A soft halo is not an automatic passing result.
- Check source resolution against rendered size and pixel density. The book's
  scaling warnings are about inadequate detail, not a ban on all resizing.
- Use licensed, appropriate assets; free availability alone does not settle usage
  rights. Treat the book's dismissal of casual smartphone replacements as a
  quality warning, not a universal claim about present-day cameras.
- Simplified product illustrations must reflect genuine capabilities. Never
  fabricate screens, data, endorsements, or functions to make a screenshot more
  impressive; distinguish an illustration from a literal product capture.
