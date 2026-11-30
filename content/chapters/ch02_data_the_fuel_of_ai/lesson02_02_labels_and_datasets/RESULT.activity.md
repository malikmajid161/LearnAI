# Result: CH2.2-activity-prototype

Builder for: Khuzaima
Branch: build/ch02-data-types
Build basis: direct user authorization to implement chapter activities, grounded in `docs/chapter-plan.md` Chapters 2.2–2.3. No approved lesson spec or Planner acceptance suite was present; this is a reviewable prototype, not a finalized lesson part.

## What was built (plain words)

Built an editable labelled dataset activity. Students can change feature values, correct labels, add/remove examples, or leave a feature blank. Dataset totals, usable rows, missing values, and label balance recalculate from the current table. A nearest-example classifier computes a prediction from the edited examples and reports its nearest example, normalized distance, known check label, or `Unknown` when no sample is close enough.

## Files created or changed

- `packages/widgets/sim/src/dataset-lab.ts` and `.css`: editable table, statistics, classifier, prediction result, bilingual UI, and accessible form controls.
- `packages/widgets/sim/tests/dataset-lab.test.ts`: config validation, prediction changes, missing data stats, unknown output, and result checks.
- `packages/widgets/sim/src/index.ts`: exports the lab.
- `packages/widgets/sim/preview/data-types/`: preview tab for dataset lab alongside the 2.1 activity.
- `content/chapters/ch02_data_the_fuel_of_ai/lesson02_02_labels_and_datasets/widget-config/`: config and English/Roman Urdu strings.
- This result report and the simulation package README.

## Commands run

- `npm.cmd run typecheck --workspace @learnai/widgets-sim` — exit 0.
- `npm.cmd run test --workspace @learnai/widgets-sim` — 3 test files passed; 12 tests passed.
- `npm.cmd run lint` — exit 0.
- `npm.cmd run format:check` — all matched files use Prettier code style.
- `npm.cmd run preview:data-types --workspace @learnai/widgets-sim` — Vite served the Chapter 2 preview on localhost port 5182.

## Acceptance tests

No Planner acceptance tests exist for Lesson 2.2. Unit tests cover the actual prediction and statistics functions. Browser interaction checks verified label edits update class counts and prediction, and clearing a feature marks the row missing and updates the usable-row count.

## What was not done and why

- No desktop-player integration; the preview is a development harness.
- No lesson status or lock change; the lesson spec and its handoff are not present.
- Roman Urdu text is a draft awaiting human language review.
- The separate Chapter 2.3 quality scenario is documented in `lesson02_03_data_quality_and_bias/RESULT.activity.md`.

## Question:

Lesson-level outcomes and acceptance criteria remain for the Planner and owners to define in the spec.

## Test dispute:

None.

## Committee questions (1-3) with short answers

1. Does changing the table alter the answer? Yes. The nearest example is recomputed using current feature values and labels.
2. What happens to rows with missing features? They are counted as incomplete and excluded from prediction.
