# LearnAI HCI review

Review date: 2026-12-16. Scope: shared app interface, sign-in, student dashboard, chapter overviews, lesson/activity/quiz navigation, teacher workspace, and unavailable chapters.

Status meanings: **Pass** = checked with the evidence listed; **Issue** = a known problem remains; **Not tested** = no completed verification. A pass applies to the stated checks, not a claim of universal HCI compliance.

| Principle | Implementation / acceptance check | Status | Evidence |
| --- | --- | --- | --- |
| 1. Visibility of system status | Current lesson phase, section, input-dependent results, saved progress and quiz state are visible. | Pass | Browser: changing Chapter 3.1 training steps from 80 to 0 changed accuracy from 24/24 to 12/24 and changed the prediction. Activity completion requires an interaction and explicit confirmation. |
| 2. Match with the learner's world | Use Learning → Activity → Quiz, familiar labels, English/Urdu, and meaningful chapter titles. | Pass | All available lessons use shared phase labels; unavailable chapters explain their status. Urdu direction/navigation verification is recorded under principle 11. |
| 3. User control and freedom | Labelled back arrow, parent destinations, editable inputs and replay controls; reset requires explicit confirmation. | Pass | Browser checked lesson and quiz back destinations; reset confirmation already exists. New shared route bar uses explicit parent URLs. |
| 4. Consistency and standards | Same action colours, language selector, spacing, cards and phase navigation across all lessons and both roles. | Pass | Shared header, chapter cards and lesson workflow verified: 30 lesson routes; all 10 chapters at 390/768/1280 widths; 44 available activity/quiz layout checks. |
| 5. Error prevention | Invalid join details rejected; incomplete quiz submission and untried activity completion disabled; unavailable content not exposed. | Pass | Browser rejected incorrect class code. Quiz submission disabled while incomplete. Mock route checks cover six locked chapters. |
| 6. Recognition rather than recall | Visible section list, numbered phases, chapter/lesson context and descriptive actions. | Pass | Browser observed shared lesson phase navigation and section labels. |
| 7. Flexibility and efficiency | Keyboard controls, skip-to-content, captions, transcript, playback preferences and responsive layouts. | Pass | Browser verified skip link focuses content without changing lesson, route navigation focuses the heading, Tab shows a solid focus outline, and transcript opens. Responsive route checks passed. |
| 8. Clear hierarchy and alignment | Equal chapter-card grid, uniform padding, aligned actions, compact progress and 248px desktop sidebar. | Pass | Measured lesson cards: matching 598px widths, 260px heights and equal action baselines; practice cards have matching 598px widths/252px heights and equal baselines. Sidebar measured 248px. Mobile cards match widths with no overflow. |
| 9. Error recognition and recovery | Explain the error, identify invalid fields, preserve entered values, allow retry. | Pass | Browser verified join-code error without clearing name/ID. Invalid fields are linked to the error message. Narration retry controls remain available. |
| 10. Help and documentation | Contextual help and transcripts remain accessible without blocking the lesson. | Pass | Browser opened Urdu contextual help, focused the question field, closed help and opened the English lesson transcript successfully. |
| 11. Accessibility and inclusion | Visible focus, >=44px main action targets, readable contrast, Urdu RTL and 390/768/1280px layouts. | Pass (scoped) | Route/viewport checks passed. Urdu root lang/dir and mirrored Back arrow verified; route focus/skip link tested. Transcript controls corrected from 40px to 44 CSS px minimum width and rechecked. Representative colours checked in source; no full contrast, screen-reader or human usability audit performed. |
| 12. Honest and persistent progress | Track actual interactions per student; teacher reads those records; reset does not affect other students. | Pass | Isolated in-memory test passed student A/B separation, saved lesson/activity/quiz results, teacher-readable records and independent reset. Device-local storage only; no server authentication or cross-device sync. |

## Regression checks completed

- Workspace TypeScript checks passed after the main implementation; final desktop check passed after alignment.
- Final production build passed after the 80% zoom change.
- Recognizer tests passed: known example, rejected distant query, and empty dataset.
- Browser checked all 30 numbered lesson shells (19 locked), all 10 chapter overviews at 390/768/1280 widths, and 44 available activity/quiz route-width combinations. No overflow or missing workflow/Back controls found.
- Teacher Students, Quiz results and Classroom settings views checked at 390/768/1280 widths: 9 checks passed. A mock student completed an activity; the teacher roster displayed 1 activity. Completion survived navigating away and back.
- Default zoom is 80% at the user's request. Electron uses native zoom; browser preview uses CSS zoom without applying both. Target minimums refer to base CSS sizes.

## Known limitations

- Cross-device progress and authenticated online teacher/student accounts are not implemented.
- The existing chapter assessments retain their authored language/assessment rules.
- Human usability testing and assistive-technology testing are not complete.
- Production bundler reports an existing JavaScript chunk above 500 kB.

## Integration update — 16 December 2026

- Added persisted light/dark theme toggle, elevated shared lesson cards, revised sign-in introduction and cleaned robot artwork.
- Contrast scans identified legacy Chapter 1–2 surfaces. Corrections were applied to text/background pairs, including traffic metrics, data activities, sorting tasks and quiz labels. Full post-integration contrast and screen-reader verification remains pending; earlier scoped passes must not be interpreted as full accessibility certification.
- Sentence captions now follow the audio clock in Lesson 1.2 and the data introduction. Boundaries are estimated from sentence lengths, not forced-aligned word timestamps. Existing voice wording remains unchanged.
- “What is data?” is a visible introduction card in Chapter 2.
- Remote main integrated with history preserved. Desktop TypeScript and production build passed after conflict resolution. Production chunk-size warning remains.
- Detailed future activity requirements: ACTIVITY_DESIGN_HANDOFF.md.
