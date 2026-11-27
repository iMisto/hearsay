# Creating depth

Source: Adam Wathan and Steve Schoger, *Refactoring UI*, PDF pp.171–198;
substantive guidance pp.172–196. These are design heuristics, not a requirement to
add dimensional effects to every interface.

## 1. Emulate a light source — pp.172–179

**Diagnose:** A button appears recessed when it should be raised, or adjacent
surfaces suggest contradictory lighting. **Decide:** Establish a consistent light
source above the interface and the intended profile of each surface. Apply only
the cues that explain that profile.

- A raised surface receives light on its upper edge and casts a shadow below.
  With a slightly downward viewing angle, show a narrow highlighted top edge,
  not both a top and bottom projecting edge. A top border or inset highlight can
  provide this; a small, downward-offset outer shadow separates it from the page.
- Choose a lighter highlight color deliberately. Translucent white can wash out
  saturation, so it is not automatically the best highlight for a colored button.
- Close-to-surface edge shadows should be fairly sharp: a small blur, not the
  broad haze of a floating dialog.
- For an inset well, reverse the cues: the lower lip catches light while the
  upper rim blocks light inside. Use a lower-edge highlight and a small inset
  shadow at the top, with enough offset control to avoid darkening the bottom.
  Inputs and checkboxes can use the same recessed treatment when appropriate.

**Check:** Raised and recessed surfaces read correctly beside each other. Stop
before physical realism adds visual noise; a useful cue is enough.

## 2. Use shadows to convey elevation — pp.180–184

**Diagnose:** Every surface looks equally prominent, or shadow choices have no
relationship to interaction. **Decide:** Assign a relative height first.

Use tight, small shadows for low elevation such as a subtly raised button;
medium shadows for a floating menu; broad, soft shadows for a attention-demanding
dialog. Greater apparent proximity increases emphasis, so a large shadow is not
an innocuous decoration. Establish a small reusable scale rather than tuning
individual elements independently. The book suggests roughly five choices:
choose low and high endpoints, then fill the intervening sizes reasonably evenly.
Reuse an existing scale if one already serves the product.

Let interaction change the height coherently. A picked-up sortable item can gain
shadow as it rises above its neighbors; a pressed button can lose or reduce its
shadow as it approaches the page. Do not assign a drag-like lift to an item that
cannot actually be moved.

**Check:** Compare button, menu, and dialog together; exercise press and drag
states. Height changes should explain the operation rather than merely animate.

## 3. Shadows can have two parts — pp.186–189

**Diagnose:** One shadow looks either muddy at the edges or too dark across a large
area. **Decide:** Separate the jobs instead of endlessly adjusting one blur.

A broad, softer shadow with a larger vertical offset describes the cast shadow
from directional light. A tighter, darker shadow with less offset describes the
contact region where ambient light is occluded. Together, they allow a gentle
large shadow and a well-defined nearby edge.

As elevation increases, reduce the tight contact component: it is strongest near
the surface and faint or absent far above it. Do not merely enlarge both shadows
while retaining a hard dark outline at the highest elevation.

**Check:** Compare the lowest and highest tokens on the actual surface color;
contact definition should recede as apparent height increases.

## 4. Even flat designs can have depth — pp.190–192

**Diagnose:** A shadow-free style lacks separation between surface levels.
**Decide:** Preserve its flat aesthetic while using other depth cues.

Within similar hues, a lighter surface often seems nearer and a darker one
recessed: try a light card on a darker field or a darker well inside a surface.
This is a contextual perceptual tendency, not a universal rule for every theme.
Alternatively, use a short, vertically offset solid shadow with no blur to lift a
card or button. Color-based depth also complements non-flat designs.

**Check:** The intended layering remains legible without adding gradients or
soft shadows simply to imitate another style.

## 5. Overlap elements to create layers — pp.194–196

**Diagnose:** Everything sits inside separate boxes, making a composition feel
unnecessarily planar. **Decide:** Introduce a clear layer relationship where
content allows it.

A card can cross the boundary between two section backgrounds; an element can
extend beyond both sides of its parent; carousel controls can overlap the image
edge. For overlapping images, add a narrow separator matching the surrounding
background so their edges do not visually collide. This creates breathing room
without losing the layered arrangement.

**Check:** Overlap still reads as intentional at narrow widths and with actual
images, not as an accidental crop or collision.

## Present-day safeguards

Lighting and color are supporting cues, never replacements for labels, visible
focus, or state semantics. Verify keyboard-operable alternatives for drag actions
and preserve pressed/selected state communication without relying on shadows
alone. Check clipping, stacking, hit targets, and focus outlines where layers
overlap; a convincing visual z-axis must not hide controls or text. Reassess
background-matching image separators in every supported theme.
