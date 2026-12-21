# Five extra activities per available chapter

Active builder: Majid's Codex. Owner request, 17 December 2026.
Base: published main 87b9ea9. Work branch: codex/chapter-practice-20.

Add five short, lesson-aligned practice activities to each built chapter (1–4).
Preserve existing activities, lessons, engines, records and quiz focus policy.
Chapters 5–10 remain locked because their lessons are not yet authored.

Use shared activity UI and existing calculations. Each new activity asks for a
prediction, lets the student change one input, calculates the outcome, and checks
the observation before recording scoped completion. Test one activity's calculation
and flow before adding the next preset. Keep the new code under
app/src/features/chapter-practice/ to reduce overlap with Khuzaima's existing widgets.

Chapter 1: traffic demand, traffic labels, topic share, competing interests, empty history.
Chapter 2: visitor average, image pixels, recycling label, missing values, garden coverage.
Chapter 3: training updates, wrong teaching labels, train/test split, group count, clustering iterations.
Chapter 4: correct-count accuracy, group representation, false alarms, missed damage, model fit.

Review later-lesson mixed quizzes against each lesson; retain order/matching/number/
short-answer variety and the three-warning submission policy.

Completed: 20 activities (five each in Chapters 1–4), sequentially registered and
verified. All 13 available lesson quizzes now contain four mixed tasks each (52).
Calculation boundaries/replay, mounted English/Urdu flows, storage failure recovery,
student isolation, 69 routes per language, quiz scoring/focus and story progress
checks pass. Desktop typecheck and production build pass. See
docs/chapter-practice-review.md for evidence and remaining visual review limits.
