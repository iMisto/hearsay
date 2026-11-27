# 06. Design and motion

The other guides settle what the app is built from. This one is about making each screen good, and about which skill to reach for at each step. The skills hold the detail; this guide tells you the order.

Two families of skills are installed:

- **Refactoring UI** (`refactoring-ui-workflow`, `-layout`, `-typography`, `-color`, `-polish`): process, hierarchy, spacing, text, colour and finish.
- **Emil Kowalski's design engineering skills** (`emil-design-eng`, `animate`, `choreograph`, `gestures`, `review-animations`, `animation-performance`, `break-ui`, `prototype`, `mobile-native`, `pick-ui-library`, `learn-taste`): interaction details and motion.

## The order of work for a feature

1. **Start from the feature.** Use `refactoring-ui-workflow`. Write down the one task the person is doing, the content it needs, the primary action and its result, and the states. Do not design navigation or an app shell before a real feature needs one.
2. **Explore cheaply if the shape is unclear.** Use `prototype` to build a few different versions behind a switcher and pick one. Skip this when the shape is obvious.
3. **Build the screen in grayscale first.** Write the screen and its stories (guide 03) using only neutral tokens. Get hierarchy from size, weight, spacing and contrast before any accent colour goes in. Use `refactoring-ui-layout` to rank what matters and to group with space, and `refactoring-ui-typography` for the type scale, line length and alignment.
4. **Add colour by role.** Use `refactoring-ui-color` to decide what each colour is for, and `oklch-skill` to produce and check the values. New colours go into the tokens file (guide 02).
5. **Make it interactive.** Use `emil-design-eng` for press and hover states, popover origins, tooltip timing and focus. Use `gestures` for drag, swipe and sheets.
6. **Add motion only where it helps.** Use `animate` to build an animation and `choreograph` when several elements move together. Durations and easings come from the tokens.
7. **Finish.** Use `refactoring-ui-polish` for depth, empty states, images and fewer borders.
8. **Try to break it.** Use `break-ui`: long names, empty lists, huge counts, one-letter names, text at 200 percent. Fix what breaks.
9. **Review.** Use `review-animations` on any motion, and `animation-performance` if anything drops frames. For a phone-sized web layout, use `mobile-native`.
10. **Keep what was learned.** At the end of a session where the person corrected design choices, run `learn-taste`. It turns each correction into a rule with its reason in `DESIGN.md`, so the next session does not repeat the mistake. Read `DESIGN.md` at the start of UI work when it exists.

## Rules that hold throughout

- **Look at the result.** Run the app or Storybook and look at each state in light and dark, at a narrow and a wide width. A component that has not been looked at is not done. If you could not look, say so.
- **Hierarchy before decoration.** If a screen feels wrong, quiet the things competing with the main content before making the main content louder. Do not use colour, shadow or motion to rescue an unclear layout.
- **Space shows what belongs together.** Gaps between groups are larger than gaps inside them.
- **Motion has a reason.** It shows where something came from, confirms an action, or keeps the reader oriented. Things people do many times a day, and anything triggered from the keyboard, get little or no animation.
- **Motion values.** Enter and exit with `ease-out`. Move things already on screen with `ease-in-out`. Never `ease-in`. Keep interface motion under 300ms; overlays and drawers may take a little longer. Animate `transform` and `opacity`, and name the properties instead of writing `transition: all`. Reduced motion is respected globally by the tokens file; check that nothing depends on an animation finishing.
- **Accessibility is part of the design.** Real buttons and labels, visible focus, keyboard access to everything, and measured contrast. Meaning never rests on colour alone.
- **Existing decisions win.** These skills give starting points. Where the tokens file, `DESIGN.md` or these guides have already decided something, follow that, and change the decision in its own file if it is wrong.

## When the skills disagree

Refactoring UI describes colour in HSL and gives pixel values from a book; this project uses OKLCH and its own tokens. Take the reasoning and apply it with the project's values. `pick-ui-library` may suggest a library where these guides already name one; the guides win. If two skills give conflicting advice about the same detail and nothing here settles it, choose the simpler option and note the choice in `DESIGN.md`.
