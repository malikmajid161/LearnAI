# Lesson 1.1: What is AI?

Status: spec-approved (Khuzaima, 2026-11-30; direct implementation approval in chat)
Owners: scene part Majid, activity part Khuzaima
Lock: builder:khuzaima
Task ids: L1.1-scene, L1.1-activity
Branches: build/L1.1-scene, build/L1.1-activity
Internet use: none

## 1. Goal
The student can distinguish a system that learns a pattern from examples from a system that follows a fixed rule, and explain that an AI model's answer can be uncertain or wrong.

## 2. Concepts
Introduces: `ai`, `rule_based_program`, `learned_program`, `narrow_ai`
Builds on: none
Common misconceptions to fix:
- Every computer program is AI.
- AI understands objects as a person does.
- A model is always correct.
- One example is enough to learn a reliable pattern.

## 3. The question (step 1: Problem)
Which familiar tools learn a pattern from examples, and which simply follow steps written by a person? Then, how can a small robot learn to recognize a new object from labelled examples, and what happens when the example is unfamiliar?

## 4. Beat table (the timeline)
| Beat | Step | Narration (en / ur string id) | Characters do | Stage shows | Student does | Computed by |
|---|---|---|---|---|---|---|
| 1.1.1 | Problem | 1.1.1.n | Student points out familiar tools | AI-around-us board with everyday examples | Predicts which tools learn from examples | none |
| 1.1.2 | Guided demonstration | 1.1.2.n | Teacher sorts the first examples aloud | Two labelled drop zones; a sample card is demonstrated | Watches a card move and reads the clue | Deterministic answer mapping; no model claim |
| 1.1.3 | Live result | 1.1.3.n | Robot studies labelled object examples | Example cards, visible feature clues and robot prediction | Predicts the robot's label before revealing it | Real nearest-example classifier with distance threshold |
| 1.1.4 | Mistake and improvement | 1.1.4.n | Student changes an example or its label | Example set and prediction update together | Adds/corrects a labelled example and predicts again | Same classifier re-runs on the edited examples |
| 1.1.5 | Try together | 1.1.5.n | Teacher guides one new object | Feature highlights connect the new object to its nearest example | Places a new object, then compares clues | Same nearest-example classifier |
| 1.1.6 | Independent activity | 1.1.6.n | Student tries an unfamiliar object alone | New object and confidence/Unknown explanation | Predicts, runs the recognizer and explains one clue | Same classifier; threshold can return `Unknown` |
| 1.1.7 | Quiz | 1.1.Q | Student answers a short practice check | Questions, explanations and score | Answers and retries | Quiz scorer |

Scene string ids above are placeholders for the scene owner; actual narration is written/reviewed by Majid and the Roman Urdu guidance by a human language reviewer.

## 5. Interaction plan
- Predictions (before a result): sort everyday examples into “learns from examples” or “follows written steps”; predict the robot's label for a familiar object before its result appears.
- Experiments ("what if?"): change an object's visible features; add or correct a labelled example and rerun the same nearest-example classifier; compare its nearest example and distance-threshold outcome.
- Independent activity: test the recognizer with a new object without step-by-step highlighting, with a visible progress counter and optional replay of instructions.
- Hint points for the chatbot: AI learns patterns from examples; fixed rules are written in advance; a model can be uncertain or wrong; adding varied, correctly labelled examples may change the result.
- Reactions: `learned_pattern`, `fixed_rule`, `uncertain_prediction`, `try_again`, `round_complete`.

## 6. Widgets and the interface between the two parts
The interface is approved by both owners before either part is built. The reusable guided drag-and-drop widget is used for the activity portion; the lesson-specific card scenarios and copy are configured by the lesson.

| Widget | New / reuse | Lives in | Props | Result shape |
|---|---|---|---|---|
| `guided-sort` | New reusable widget | `packages/widgets/sim` | `{ lang, initialState, config }`; config has lesson id, palette token, guide steps, draggable everyday-example cards, labelled drop zones, accepted mappings and hint strings. | `{ score: 0..1, attempts, details: { correct, total, outcomes, explanationIds } }`; emits `onChange(state)` and `onComplete(result)` |
| `recognizer-lab` | New reusable widget | `packages/widgets/sim` | `{ lang, initialState, config }`; config has example objects, numeric toy features, labels, test objects and an `unknownThreshold`. | `{ score: 0..1, attempts, details: { predictions, closestExampleIds, distances, outcomes } }`; emits `onChange(state)` and `onComplete(result)` |

`guided-sort` supports mouse/touch drag and drop plus keyboard: focus a card, press Space/Enter to pick it up, arrows/Tab to select a zone, Space/Enter to place, Escape to cancel. Cards have accessible names and explicit labels; color is never the sole clue. The persistent guide panel shows (1) current step, (2) one short action sentence, (3) why it matters, and (4) a visual example/arrow. Incorrect placements stay movable and show a brief reason plus “try again”; they do not advance. A correct placement animates the card into the zone, marks the step, and updates progress. Include “Show me” demonstration and replay, reduced-motion behavior, visible completion state, and no countdown.

Visual direction: match the approved application shell palette and spacing tokens when supplied by the scene/app owner; use existing CSS variables, typography and button styles, with warm neutral canvas, high-contrast zone outlines, one restrained accent, clear card illustrations, generous hit targets and consistent rounded surfaces. Do not invent a conflicting palette or add a dependency. Responsive layout keeps guide and zones visible together; on narrow view the guide sits above the board.

## 7. Real computation
The robot uses a small deterministic nearest-example classifier over declared toy features, with a distance threshold. It needs no random seed. The same function powers teacher demonstration and student experiments. It returns the predicted label (or `Unknown`), closest example id, distance and threshold comparison. A unit/acceptance test compares the result with a transparent reference calculation on fixed input. Drag/drop concept sorting uses explicit answer mappings and makes no AI-result claim.

## 8. Quiz
Practice question: “Which system changes its prediction when you add a useful labelled example?” Options: “A system learning from examples” (correct), “A fixed rule that never reads examples”, “Neither”. Explain each wrong answer; concept `learned_program`; level `topic`.

## 9. Strings
All visible UI text is keyed in lesson widget configuration, in English and Roman Urdu according to the approved language rule. IDs use `1.1.4.w.<key>`. Include concise guide/action/why text, card and zone labels, keyboard instructions, hint and retry feedback, prediction/outcome explanations, completion summary and replay controls. The language decision is marked unconfirmed in the repo; both owners must resolve this inconsistency before approval/build. Glossary: AI / Artificial Intelligence — AI / Artificial Intelligence; model — model; example — misaal; rule — qaaida; prediction — peshgoi.

## 10. Assets
Original flat 2D school sorting desk, picture cards (recyclable bottle, cup, ball, leaf, unfamiliar patterned container), rule/example labels, example-to-prediction connector and simple focus/highlight states. Use SVG or CSS primitives consistent with stage art. All essential meaning also has text/icon labels. No external art.

## 11. Files to create (paths)
- `content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/SPEC.md` (this document)
- `content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/strings.json`
- `content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/guided-sort.json`
- `packages/widgets/sim/src/guided-sort.ts`
- `packages/widgets/sim/src/guided-sort.css`
- `packages/widgets/sim/src/index.ts`
- `packages/widgets/sim/tests/guided-sort.test.ts`
- `tests/acceptance/L1.1-activity/check_l1_1_activity.py`
- `content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/RESULT.activity.md`

## 12. Acceptance tests
Committed by the Planner before build under `tests/acceptance/L1.1-activity/`:
- A correct placement advances exactly one step; an incorrect placement gives its configured reason and leaves the card available to retry.
- Every card can be placed and removed using mouse and keyboard; Escape cancels a keyboard pickup.
- The guide shows step number, action and learning reason; replay and “Show me” work without changing score.
- Completed steps persist while language changes; every configured UI string exists in English and Roman Urdu.
- Reduced-motion mode suppresses movement while retaining clear state transitions.
- Same input/examples yields the same model result; adding a counterexample changes a result when expected; an out-of-threshold input returns `Unknown`.
- Result details report correct/total/attempts and valid outcome ids; completion fires once only after all required placements.
- Activity layout and UI tokens use the app theme, have visible focus, accessible labels, contrast and no color-only cues.

The chapter-level activity plan in `../activity/README.md` and chatbot knowledge in `../chatbot/knowledge.md` cover both lessons in this chapter. Lesson 1.2 is built after Lesson 1.1 is finalized, following `docs/workflow.md`.

## 13. Commands (exact)
1. `npm ci`
2. `python tools/dev.py lint`
3. `python tools/dev.py typecheck`
4. `python tools/dev.py test-sim`
5. `python tests/acceptance/L1.1-activity/check_l1_1_activity.py`
6. `python tools/dev.py test-contracts`

## 14. Out of scope
- Building or changing the scene, stage, app shell or player-owned paths.
- Building the full dataset builder, training service, progress store or chatbot engine.
- Adding user accounts, sync, network calls or external assets/services.
- Promoting lesson-specific chapter content into other chapters.
- Claiming the concept sorting itself is an AI model.

## 15. Questions for the owner
1. Confirm the widget language conflict: repo decision says activity text is English-only, while the broader contract requires bilingual user-facing strings and the activity must support the selected Urdu/English mode. Does the lesson use keyed English + Roman Urdu activity text?
2. Confirm the palette can consume the app's design tokens rather than defining independent widget colors. (Default proposed: consume tokens, use an accessible fallback only in isolated preview.)
3. Approve “school recycling helper” as the Lesson 1.1 activity story and the scenario card set.
4. Confirm the classifier example features can be a tiny, transparent authored dataset (shape/color cues) for teaching; they must not imply real-world image understanding.
5. Which app screenshot/theme tokens should the widget match? No app screen currently exists in the repo.

## 16. Committee questions to prepare
- How can a student tell whether a system learned from examples? The activity lets them add a labelled example and observe the same deterministic nearest-example classifier change its output.
- Is every drag-and-drop choice AI? No. Sorting concept cards checks explicit answers; the separate prediction demonstration uses a real deterministic classifier.
- How is it accessible without a mouse? Keyboard users focus, pick up, choose a zone, place, or cancel, with visible focus and screen-reader labels.
