# Result: CH2.1-activity-prototype

Builder for: Khuzaima
Branch: build/ch02-data-types
Build basis: Khuzaima's direct request to implement chapter activities, grounded in `docs/chapter-plan.md` Chapter 2.1. No approved lesson `SPEC.md` or Planner acceptance tests were present; this is a reviewable activity prototype, not a finalized lesson part.

## What was built (plain words)

Built a guided bilingual activity that helps students distinguish numbers, text, images, sound, and tables. Each sample has a visual, a small guide prompt, an optional hint, a check-and-retry step, and an explanation after a correct answer. Keyboard and mouse input work. The result score is computed from first-try answers; the widget does not use a model or claim one is involved.

## Files created or changed

- `packages/widgets/sim/src/data-type-explorer.ts` and `.css`: state, validation, result calculation, UI, accessibility, responsive layout.
- `packages/widgets/sim/tests/data-type-explorer.test.ts`: config, retry, scoring, and validation tests.
- `packages/widgets/sim/src/index.ts` and `tests/smoke.test.ts`: module export and package smoke coverage.
- `packages/widgets/sim/preview/data-types/` and `vite.data-types.config.ts`: local bilingual preview.
- `content/chapters/ch02_data_the_fuel_of_ai/lesson02_01_types_of_data/widget-config/`: sample config and English/Roman Urdu strings.
- `packages/widgets/sim/package.json`: `preview:data-types` script.

## Commands run

- `npm.cmd run typecheck` — all workspace typecheck scripts exited 0.
- `npm.cmd test` — 10 test files passed; 14 tests passed across workspaces.
- `npm.cmd run lint` — exit 0.
- `npm.cmd run format:check` — all matched files use Prettier code style.
- `npx.cmd vite build --config vite.data-types.config.ts` from `packages/widgets/sim` — 9 modules transformed; production build succeeded.
- `npm.cmd run preview:data-types --workspace @learnai/widgets-sim` — Vite served `http://127.0.0.1:5182/`.

## Acceptance tests

No Planner-owned acceptance tests exist for Chapter 2.1 activity. The widget unit tests passed. Manual localhost checks covered a wrong answer and retry, a correct answer, all five samples, Enter-key input, and the Roman Urdu language switch.

## What was not done and why

- This prototype has not been integrated with the lesson player or approved against a lesson spec.
- The Chapter 2.1 activity row remains `planned` until its lesson spec and lock handoff exist.
- Roman Urdu strings remain a draft pending human language review.
- Other lesson activities and the chatbot engine still require their task specs and interfaces.

## Question:

The lesson-level interface and acceptance criteria remain for the Planner and owners to decide in the lesson spec.

## Test dispute:

None.

## Committee questions (1-3) with short answers

1. How is the score computed? It is the share of samples answered correctly on the first try; attempts and answers are returned in `details`.
2. What does the sound visual mean? It is a static waveform illustration, not playable audio.
