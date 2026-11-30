# Result: L1.1-activity

Builder for: Khuzaima
Branch: build/L1.1-activity
Spec version built: dd8ad7a (L1.1 activity spec, approved for direct implementation by Khuzaima on 2026-11-30)

## What was built (plain words)

Built a bilingual, guided AI-or-not sorting activity with drag-and-drop and keyboard operation, hints, replayable steps, progress feedback, and a matching nearest-example recognizer lab. The recognizer computes distances from editable features, allows students to add a mislabeled training example, and reports `Unknown` when no example is sufficiently close. Added chapter-level activity notes and chatbot retrieval knowledge, plus a local preview.

## Files created or changed

- `packages/widgets/sim/src/`: guided sorter, nearest-example classifier, recognizer lab, styles, and exports.
- `packages/widgets/sim/tests/`: unit tests for sorter, classifier, recognizer lab, and smoke behavior.
- `packages/widgets/sim/preview/`: local bilingual activity preview.
- `content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/`: activity spec and widget configuration.
- `content/chapters/ch01_what_is_ai/activity/README.md` and `chatbot/knowledge.md`.
- Package scripts and TypeScript settings for preview, build, and test discovery.
- `docs/lesson-status.md`: activity status recorded as built under builder:khuzaima; draft PR #20 is open.

## Commands run

- `npm.cmd run typecheck --workspace @learnai/widgets-sim` — exit 0.
- `npm.cmd run test --workspace @learnai/widgets-sim` — 4 files passed; 11 tests passed.
- `npm.cmd run lint` — exit 0.
- `npm.cmd run preview:build --workspace @learnai/widgets-sim` — Vite production build succeeded (14 modules).
- `curl.exe -fsS --max-time 5 http://127.0.0.1:5180/` — returned the preview HTML (HTTP 200).

## Acceptance tests

No Planner-owned acceptance tests for L1.1 activity were present in `tests/acceptance/`. The widget unit suite passed as reported above.

## What was not done and why

- Integrated into the desktop shell; `apps/desktop` is outside this activity preview and is owned separately.
- Lesson 1.2 and later lesson activities; their lesson specs and acceptance tests are not present yet.
- Native Urdu wording review; Roman Urdu widget strings are marked draft for owner review.
- Chapter 7 integration; the project requires its joint integration test before Chapter 7 changes.
- Full manual end-to-end lesson playback; the lesson player/scene is not available in this worktree.

## Question:

None for the implemented 1.1 widget slice.

## Test dispute:

None.

## Committee questions (1-3) with short answers

1. Does the widget compute recognition from examples? Yes. It computes nearest-example Euclidean distance and applies a configurable unknown threshold.
2. Can the sorter be used without dragging? Yes. Cards and zones are keyboard operable; the preview was visually checked, while full desktop-shell manual play awaits integration.
