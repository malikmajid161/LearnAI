# Chapter practice and quiz review — 17 December 2026

Owner request: five additional activities per available chapter, distributed across
the lessons, with refreshed lesson-aligned mixed quizzes. Active builder: Majid's
Codex, branch codex/chapter-practice-20, based on published main 87b9ea9.

## Delivered

The catalog in app/src/features/chapter-practice/activities.json contains exactly
20 bilingual activities: five each in Chapters 1–4. Existing primary activities
and stored records remain intact. Chapters 5–10 remain locked.

Each activity exposes one bounded input, requires a prediction before Run, uses
existing computation, displays the measured before/after values, and requires a
correct observation before saving completion. Wrong predictions do not prevent
learning; wrong observations allow retry. Changing the input or prediction clears
the previous result. Completion uses student-scoped Progress storage and reports
storage failures honestly. Chapter overviews and activity menus link to the extras.

All 13 available lessons have four mixed quiz tasks: ordering, matching, numeric
and short answer (52 total). Lesson 1.1 questions cover its introductory meaning
and human-check content. The three-warning focus policy remains. Revised content
gets a versioned draft key so obsolete answers are not graded against new questions.

## Verification

- node tools/check-chapter-practice.mjs --complete: all 20; valid input ranges,
  invalid values/steps, deterministic replay, computed fixtures and five/chapter.
- node tools/check-practice-ui.mjs and its ur variant: all 20 mounted flows,
  prediction/result invalidation, observation retry, save/retry, student isolation,
  teacher-readable totals and simulated storage failure/recovery.
- node tools/check-course-routes.mjs and its ur variant: 69 routes each, including
  all new activities and unavailable-route guards; one shared heading/footer.
- node tools/check-mixed-quizzes.mjs: 52 task scoring, Urdu numeric/term answers,
  partial/empty answers and three-warning policy.
- node tools/check-quiz-dom.mjs: all 13 mounted quizzes, obsolete draft isolation,
  focus deduplication/submission, navigation protection, diagram modal keyboard
  behavior and the simple three-step Lesson 1.1 activity.
- node tools/check-story-progress.mjs: scoped learning/activity/quiz persistence.
- npm run typecheck --workspace @learnai/desktop and production Vite build: pass.

Native Chrome review of the traffic-demand page at the existing 80% zoom checked
the shared workspace, activity selection, card arrangement, English, Urdu RTL and
dark theme. No visual claim is made for all 20 pages or exact 390/768/1280 viewport
coverage. Responsive CSS stacks controls at narrow widths and uses 44px targets;
full device-width visual acceptance remains to be completed. Large production
bundle warnings and school-PC performance measurements remain open.
