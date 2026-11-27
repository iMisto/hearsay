# Leveling Up

Source: *Refactoring UI*, Adam Wathan and Steve Schoger, PDF pp. 249–252.
This chapter proposes two complementary habits: notice decisions outside your own
repertoire, and reconstruct admired interfaces to discover the details behind them.
The learning record below operationalizes those habits; it is not a book template.

## Notice decisions you would not have made — pp. 250–251

**Diagnosis:** an interface looks good, but the only observation is “polished” or “I like it.”
**Decision:** isolate a specific choice that differs from your default approach.
**Action:** ask what the designer changed, what it emphasizes, and what problem it might solve. The source illustrates an inverted datepicker background, a button placed inside a text input, and a headline using two text colors. These are prompts to investigate, not treatments every interface needs.
**Check:** describe the decision independently of the original brand and explain a plausible purpose. Label that purpose as a hypothesis unless there is evidence of the designer's intent.

For example, “the search action shares the field's visual container” is more useful than “copy that search box.” It suggests a hypothesis about grouping related controls that can be tested elsewhere.

## Reconstruct to expose hidden decisions — pp. 251–252

**Diagnosis:** observation alone misses why your approximation feels different.
**Decision:** recreate a bounded interface from its visible result without inspecting its implementation first. Directly copying styles bypasses the judgment this exercise is meant to train.
**Action:** choose one manageable surface and approximate it using your own content and permitted assets. Compare the same viewport and state, then change one meaningful variable at a time. Differences can reveal tighter heading line height, more letter spacing for uppercase text, or layered shadows—the chapter's examples of discoveries made through reconstruction.
**Check:** explain which adjustment narrowed a visible difference and why. A close-looking copy without an explanation is weaker learning than a documented discovery that transfers.

## A concrete learning loop

1. **Capture the decision.** Record the source, visible state, and one unfamiliar treatment. **Done when:** the observation names an actual arrangement, contrast relationship, or typographic choice rather than a general aesthetic.
2. **Predict its function.** Write what you would normally do and why the observed alternative might help. **Done when:** the hypothesis predicts a visible effect, such as stronger grouping or a more compact heading.
3. **Reconstruct the bounded surface.** Use available design or browser tools and your own materials; defer developer-tool inspection. **Done when:** the relevant treatment can be compared at a matching size and state. A static study need not implement the original service, but must be labeled a study, not a working product.
4. **Compare and adjust.** Note a concrete mismatch, alter one variable, and compare again. **Done when:** the record identifies both the change and its observed effect, including unsuccessful experiments.
5. **Extract and transfer.** Write a conditional rule and try it in a second appropriate context. **Done when:** the record includes a useful case, a limiting case, and a decision to retain, revise, or reject the rule.

A compact output record is: **source/state → surprising decision → hypothesis → reconstruction difference → adjustment/effect → conditional rule → next application/limit**.

Example rule: “For a short, multi-line display heading, tighter line spacing may improve cohesion; compare readability and collisions before retaining it.” This captures a relationship, not an instruction to tighten all text. A dense paragraph is a useful counterexample.

## Present-day safeguards and verification

Reconstruction is a learning method, not permission to redistribute a copied brand, logo, image, distinctive identity, or proprietary implementation. Use original or licensed materials; keep any permitted reproduction clearly bounded as study. Do not export the original's mistakes into production: an embedded action still needs semantic controls, clear labels, keyboard/focus access, and adequate target separation; two-color text still needs readable contrast.

The observable result is a tested design hypothesis and a reusable conditional rule—not collected screenshots, copied CSS, or an unsupported claim of identical behavior. Continuing this cycle builds a vocabulary of decisions rather than a catalog of imitations.
