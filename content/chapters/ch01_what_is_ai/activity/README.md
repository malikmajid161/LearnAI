# Chapter 1 activities: What is AI?

Status: draft; align each lesson activity with its approved `SPEC.md` before building.
Owner: Khuzaima
Source plan: `docs/chapter-plan.md`, Chapter 1

This folder holds chapter-level activity design and shared content. Lesson-specific settings belong in each lesson's `widget-config/`; widget code belongs in `packages/widgets/`. Keep the existing chapter and lesson folders in place.

## Chapter learning goal

Students recognize that some programs learn patterns from examples, distinguish them from ordinary rule-following software, and understand that a learned model can be uncertain or wrong.

## Activity map

| Lesson | Activity | Student interaction | What the activity teaches | Computation |
|---|---|---|---|---|
| 1.1 What is AI? | AI-around-us sort | Drag everyday tool cards into “learns from examples” or “follows written steps”; receive a clue, retry, then explain one choice | AI is identified by learning from examples, not by a device looking impressive or being fast | Explicit, reviewed answer mapping; this sort does not claim to run AI |
| 1.1 What is AI? | Robot recognizer lab | Predict a label, inspect visible features, add or correct a labelled example, and try a new object | A model uses patterns in examples; its answer can change with its examples and it may return “Unknown” | Deterministic nearest-example classifier over small, visible toy feature vectors, with a distance threshold |
| 1.2 AI versus ordinary software | Same-task comparison | Give the same objects to a hand-written rule sorter and the learned recognizer; change an input and observe which behavior changes | A rule program follows the rules its author wrote; the learned model derives its response from examples | Hand-written rule function beside the same nearest-example classifier |
| 1.2 AI versus ordinary software | Speed demonstration | Start both methods on the same fixed batch, make a prediction, then reveal measured elapsed time and count | Computers can execute either kind of program quickly; speed alone does not make a program AI | Both methods process the same fixed inputs; measure with a monotonic clock, show raw duration and sample count, and do not claim a general speed winner |

## Shared interaction pattern

1. Show one short instruction at the top of the activity panel: what to move or change.
2. Show why the step matters beside a small visual example (rule card, labelled examples, or highlighted feature).
3. Demonstrate the first move with a visible arrow or “Show me” control; the learner may replay it.
4. Let the student predict before revealing any model result.
5. On an incorrect sort, keep the card movable, explain the relevant clue, and offer another try. Do not use color alone to mark right or wrong.
6. On a model error, show the closest example and feature distance; allow the student to change a label/example and run the same computation again.
7. End with an independent “what if?” input and a short explanation prompt. No countdown.

Use large illustrated cards, labelled zones, strong focus outlines and generous drop targets. Support mouse and keyboard; reduced-motion mode preserves the same state changes without animated travel. Use the application's theme tokens when available, with accessible contrast and a neutral fallback for previews. The scene stage remains unmirrored in Urdu mode.

## Lesson boundaries

- 1.1 owns the AI-around-us sort and recognizer lab. Its lesson widget configuration belongs in `lesson01_01_what_is_ai/widget-config/` after the lesson spec and interface are approved.
- 1.2 owns the rule-versus-learned comparison and speed demonstration. Its lesson folder is created when work on that lesson starts, following the existing chapter table and workflow.
- This chapter index does not replace either lesson spec, add a chapter quiz, or contain executable code. The chapter quiz remains Majid's material under `quiz/`.

## Review checklist before a lesson build

- Both lesson owners approve the widget name, props, result shape and scene outcome ids in that lesson's spec.
- Every visible activity string has the approved English and Urdu/Roman Urdu forms; the language decision and Urdu review are resolved before final strings are treated as ready.
- The model result is produced by the named function, never by the scene script or a fixed animation.
- The first task is guided, a prediction occurs before a result, and the last task gives the student an independent try.
