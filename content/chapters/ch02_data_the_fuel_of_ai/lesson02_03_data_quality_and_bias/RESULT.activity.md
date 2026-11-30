# Result: CH2.3-activity-prototype

Builder for: Khuzaima
Branch: `build/ch02-data-types`
Build basis: direct user authorization to implement chapter activities, grounded in `docs/chapter-plan.md`, Chapter 2. No approved lesson spec or Planner acceptance suite was present; this is a reviewable prototype, not a finalized lesson part.

## What was built

Added a separate Chapter 2.3 scenario to the existing dataset lab. It starts with one missing feature and an uneven label distribution (four Sunny and one Rainy among usable examples). The learner can inspect the missing row, compare usable rows and label counts, edit the data, and run the same nearest-example computation. The incomplete example is excluded from the prediction; changing labels or values changes the computed outcome.

## Files created or changed

- `widget-config/dataset-lab.json` and `strings.json`: Chapter 2.3 scenario and bilingual draft guidance.
- `packages/widgets/sim/preview/data-types/main.ts`: added a dedicated Chapter 2.3 tab.
- `packages/widgets/sim/tests/dataset-lab.test.ts`: validates the scenario statistics and prediction.
- This result report.

## Verification

- `npm run typecheck --workspace @learnai/widgets-sim` — passed.
- `npm run test --workspace @learnai/widgets-sim` — 3 files passed; 14 tests passed.
- `npm run lint` — passed.
- `npm run format:check` — all matched files use Prettier style.
- `vite build --config vite.data-types.config.ts` — 15 modules transformed; build passed.
- Browser preview at `http://127.0.0.1:5182/`: 6 total rows, 5 usable, 1 missing, Sunny 4/Rainy 1; model computed Rainy from `ex-05` at distance 0.13. Roman Urdu guidance and computed result were checked in the browser.

## Scope limits

- No approved lesson spec or acceptance suite exists; the activity remains a prototype and lesson status/lock are unchanged.
- Roman Urdu is a draft pending language review.
- The small nearest-example model demonstrates this edited sample only; it does not establish general fairness.
