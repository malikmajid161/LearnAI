# Current shared version — 20 December 2026

Use the repository root (the directory containing `package.json` and `.git`).

```powershell
git status --short
# Pull only after preserving any local work.
git pull --ff-only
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


## Guided data and model lab

Use `app/` for the runnable app; `apps/desktop/` is retained legacy source.
The Windows delivery folder contains `LearnAI.exe` and `run.bat`;
`LearnAI/` contains the current Git checkout. Older source and executable copies
are preserved in `.app-backups/`, outside the checkout. Student records remain
in the existing application profile and school-server data directory.

- Dataset import/preparation: `app/src/features/dataset-builder/`.
- Real public mini-projects and optional online features: `app/src/features/training-lab/`.
- Local numerical algorithms: `packages/widgets/dataset-builder/src/numeric.ts`
  and `extra-classifiers.ts`.
- Computed plots: `ResultCharts.tsx`; worker stages/loss: `TrainingTrace.tsx`.
- Teacher-only masked-key setup: `GroqSetup.tsx`; paste, then press Connect key.
- School-server online endpoints: `services/access/app/online.py`.
- AI chat learning guide: `app/src/features/tools-guide/LearnWithLlms.tsx`.

Run `npm test`, `npm run typecheck --workspace @learnai/desktop`,
`npm run build --workspace @learnai/desktop`, and
`python -m pytest services/access/tests -q`. Build a portable app with
`npm run electron:portable --workspace @learnai/desktop`.

Optional online requests require a connected school server. The teacher's Groq
key is never committed. Synthetic examples are labelled and validated; good
synthetic-data scores do not establish real-world accuracy. Public dataset
imports preserve all rows and attribution. Physical multi-PC Wi-Fi and the
4 GB target computer still require a school-hardware test.
