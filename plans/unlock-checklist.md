# Unlock checklist for Chapters 5, 6, 8, 9 and 10

Chapters 5, 6, 8, 9 and 10 are built but locked. Chapter 7 is untouched until the joint gate passes (see content-plan.md).
Do these steps in order for each chapter. Do not unlock a chapter before every step is ticked.

1. Record narration: run `record-lesson-voices.bat` on a laptop with internet (Microsoft Edge neural TTS). No paid voice service.
2. Human Urdu review: a native reviewer checks every `strings.json`, `story.json` and `theatre/lines.json` of the chapter. The text was written without native review.
3. Check that each `scene.json` duration matches the recorded audio (durations are estimated from word count).
4. Theatre scripts (`story-theatre/scripts-N-M.ts` and `registry.ts`) and the chapter quiz bank (`quiz/bank.json`) exist for the chapter.
5. Add the chapter number to `OPEN_BUILT_CHAPTERS` in `app/src/navigation.ts`.
6. Fix `chapterLessons` in `app/src/features/progress/course-progress.ts`: its position in the list is the chapter number, and Chapter 7 has no slot, so opening Chapter 8 or higher needs the indexes aligned first.
7. Update the "locked by default" tests: the `readPage(hash)` checks for that chapter now expect "guided-course".
8. Run `npm run typecheck` and `npm test`, take screenshots of each lesson in English and Urdu, then merge only when all CI checks pass.
9. Never claim full SRS compliance; the SRS is locked.
