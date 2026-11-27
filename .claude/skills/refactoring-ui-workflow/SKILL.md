---
name: refactoring-ui-workflow
description: >
  Use when starting a UI feature, stuck designing an app shell, narrowing visual
  choices, choosing an interface personality, or learning from a polished UI.
  Turn feature-first sketches into an implementation-grounded design brief and
  short design/build cycles; study unfamiliar visual decisions through deliberate
  reconstruction and comparison.
---

# Refactoring UI Workflow

Start with a useful user action, make decisions at the fidelity they deserve, and
learn from working interfaces rather than speculation alone. This skill covers
process and visual learning, not detailed typography, palette, or layout tuning.
Use the project's existing design system and product requirements before creating
new visual rules.

## When to use

- “Start this feature,” “I keep tweaking the navigation,” or “there are too many choices.”
- “Make this feel professional/playful” when the personality lacks a concrete direction.
- “Help me learn from this interface” when the goal is transferable visual judgment.
- Not a reason to redesign a settled app shell or replace an established brand.

## Core mental models

- **Feature before container:** real tasks reveal navigation needs; an empty shell does not.
- **Fidelity follows uncertainty:** rough sketches answer structure questions; working UI exposes behavior problems.
- **Small but real beats elaborate but implied:** visible capabilities must match deliverable behavior.
- **Constraints reduce repeated decisions:** choose among meaningful alternatives, then reuse the result.
- **Study decisions, not identities:** understand why an unfamiliar treatment works instead of copying a brand.

## Procedure

1. **Inspect the context.** Use available file/search tools to read relevant UI,
   requirements, tokens, components, and implementation constraints. Identify the
   audience and an existing representative screen. **Complete when:** existing
   conventions and unknown dependencies are listed, not guessed.
2. **Write a feature brief.** Specify one user task, required inputs/content, the
   primary action, its real result, required states, dependencies, and explicit
   non-goals. Separate implemented, feasible-but-unbuilt, and speculative behavior.
   **Complete when:** someone can describe the useful end-to-end action and which
   capabilities the design must not imply.
3. **Explore cheaply.** Sketch a few materially different arrangements of that
   feature before deciding a new app shell. Use coarse marks or low-fidelity blocks;
   postpone fonts, icons, shadows, and decoration. Refine hierarchy in grayscale
   with size, spacing, and contrast. **Complete when:** one arrangement makes the
   task and primary action clear without decorative color; discard rejected sketches.
4. **Choose a coherent personality.** Use audience expectations and the current
   brand to select a direction for type, color, corner treatment, and language.
   Study audience-adjacent examples rather than cloning a direct competitor.
   **Complete when:** the brief records a few concrete choices and their audience
   rationale, while labels and instructions remain unambiguous.
5. **Constrain unresolved choices.** Prefer existing tokens; otherwise establish a
   small, distinguishable set only where repeated decisions warrant it. Compare a
   candidate with its neighbors and move the comparison toward the better choice.
   **Complete when:** selected values are reusable and rejected alternatives have a
   visible reason, not merely a one-pixel preference.
6. **Build and evaluate a real slice.** Within approved scope, implement the useful
   behavior early and inspect the running interface with representative content,
   empty/error states, and relevant awkward cases. Revise design from observed
   problems, then take the next feature through the cycle. **Complete when:** the
   primary action produces its promised result and known blocking problems are
   resolved; a mockup is never reported as implemented functionality.
7. **For deliberate practice, run a learning loop.** Pick one surprising decision,
   predict its purpose, reconstruct the treatment without inspecting its code,
   compare the result, and record a conditional rule. **Complete when:** the record
   contains an observed difference, a reasoned adjustment, and a second context
   where the rule might help or fail—not just a screenshot collection.

## References

- [Starting from Scratch](references/starting-from-scratch.md): feature briefs, disposable sketches, realistic cycles, personality, and constrained systems; PDF pp. 7–34.
- [Leveling Up](references/leveling-up.md): unfamiliar decisions, reconstruction, and a concrete learning record; PDF pp. 249–252.

## Pitfalls and verification

- Do not polish a speculative shell, keep refining disposable wireframes, or display controls for unavailable capabilities.
- “Smallest useful” does not authorize dropping user requirements; negotiate scope changes explicitly and name unavailable prerequisites.
- Treat personality associations as contextual heuristics, not universal color psychology or fixed rules for all corner shapes.
- Preserve semantic controls, form labels, keyboard/focus access, and contrast throughout; grayscale work is not an accessibility audit.
- Verify the brief against the actual UI: visible promises, working outcomes, coherent visual decisions, and reused project conventions must agree.

Source: synthesized from *Refactoring UI* by Adam Wathan and Steve Schoger.
Accessibility, scope-control, and asset-use safeguards are present-day qualifications, not claims that the book establishes them.
