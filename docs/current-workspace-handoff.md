# Current shared version — 17 December 2026

Use the repository root (the directory containing `package.json` and `.git`).

```powershell
git switch main
git pull --ff-only origin main
npm ci
npm run dev --workspace @learnai/desktop
```

Open http://127.0.0.1:4330. The active app is `app/`, not legacy `apps/desktop/`.
Use Node 24 for the current authoring/check scripts. The Windows launcher remains available.

## Where to work

- Activities: Chapter 1 `chapters/ch01_what_is_ai/activity/`; Chapter 2
  `chapters/ch02_data_the_fuel_of_ai/ui/activity/`; Chapter 3–4 activity mode in
  `app/src/features/guided-learning/GuidedPlayer.tsx`.
- Shared shell/navigation: `app/src/CourseWorkspace.tsx`, `navigation.ts`.
- Shared lecture UI: `app/src/features/narrated-learning/`.
- Mixed quizzes: `app/src/features/assessment/`; authoring script
  `tools/author_mixed_quizzes.py`.
- Read `ACTIVITY_DESIGN_HANDOFF.md` before activity changes. User instructions
  supersede old module boundaries. Preserve computation and student records.

## Included now

13 available lectures across Chapters 1–4 (including 2.0), shared narrated player,
English/Urdu local narration, chapter-specific animated characters/backgrounds,
lesson-aligned mixed quizzes and three-warning submission policy. Lesson 1.1 now
has three easy concept questions with immediate retry hints; the rejected example
editor and scanner are not on that route. Chapters 5–10 remain locked previews.

## Checks

```powershell
npm run typecheck --workspace @learnai/desktop
npm run build --workspace @learnai/desktop
node tools/check-course-routes.mjs
node tools/check-course-routes.mjs ur
node tools/check-quiz-dom.mjs
node tools/check-mixed-quizzes.mjs
node tools/check-story-progress.mjs
```

Narration audit: install `tools/story-voice-requirements.txt` in a Python environment,
then run `python tools/check_story_audio.py`. Bundled audio plays without Python.

Large production chunks and unmeasured school-PC performance remain documented.
Root-wide legacy typechecking is separate from the active desktop check above.
Current review evidence: `docs/activity-quiz-ui-review.md` and
`docs/player-consistency-review.md`.

## Chapter practice follow-up — 17 December

Completed five extra activities per available chapter (Chapters 1–4, 20 total),
distributed across lessons. New code is isolated in app/src/features/chapter-practice/.
All 13 lesson quizzes now contain four mixed tasks each (52 total). The activity
menus and chapter overviews expose the additions; existing activities remain.
See docs/chapter-practice-review.md for commands, verification and visual limits.
Coordinate actual overlapping edits before changing the same activity files.
