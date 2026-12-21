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

## Narrated story revision — 16 December 2026

- Owner approved 1.3 AI in everyday life, requested high-quality characters/icons, then clarified that Learning should be a narrated character presentation without student tasks. Implemented a 17-beat Sana/Robo story with real recommendation outcomes. Independent challenges and a four-question quiz remain separate routes.
- Original generated classroom illustration and transparent character sheet are bundled in the 1.3 assets directory. Live scene props and icons are native vectors. The player uses narration time for visible state, captions and approximate speaking movement; no phoneme lip-sync or rendered video is claimed.
- Replaced the active 2.1, 2.2 and 2.3 learning presentations with new bilingual stories. Existing data models, activity/assessment routes and stored records are preserved. New stories demonstrate actual wrong-label reversal, missing/duplicate counts and separate held-out sun/shade results.
- Desktop typecheck and production build passed. Build output: C:/Users/Admin/AppData/Local/Temp/learnai-narrated-story-build; log: C:/Users/Admin/AppData/Local/Temp/learnai-narrated-story-build.log. Existing large-JavaScript-chunk warning remains.
- Node checks passed: recommendation empty/invalid/tied/changed histories; nearest-example answer changes when the nearest teaching label is wrong; missing and duplicate detection; sun-only held-out result 2/4 versus both-condition result 4/4.
- tools/check-story-progress.mjs passed using isolated synthetic stores: two students' learning/activity/practice and Chapter 2 section records are separate; aggregate summaries read the correct student; failed writes return false and do not falsely complete 1.3 learning. This does not constitute a full teacher UI or cross-device audit.
- Browser checks: 1.3 English narration loaded and its audio time advanced; scenes changed automatically; Pause stopped playback. A deliberate wrong quiz answer produced the expected 3/4 result with explanation and saved status. Independent activity generated correct science and art suggestions. Editing history clears the previous challenge result; a later check also found prediction edits needed to clear completion, which was fixed.
- Representative scene screenshots inspected at viewport overrides 390, 768 and 1280, including Urdu RTL and light/dark. Fixed dark-theme table/board text colors and mobile board/character spacing. Temporary viewport and original English/dark settings were restored. A complete all-route/language/theme/width matrix and formal contrast scan remain pending.
- English 1.3 narration is complete. 2.1 Robo narration succeeded but its Sana request failed on HeyGen's monthly allowance. No 2.2/2.3 HeyGen generation was attempted after that failure. Urdu generation has only its first 1.3 clip; subsequent generation returned NoAudioReceived twice. Missing recordings show an explicit timed-caption notice. Fallback voice approval is pending; these lessons must not be described as having complete bilingual narration.
- Full keyboard-only completion, a full uninterrupted narration run with end-to-end completion, manual listening to all recordings, target lab performance and independent review remain pending. Full workspace typecheck remains blocked by missing vitest declarations in existing package tests.
- Final activity retest: a successful science prediction followed by editing the prediction disabled Next challenge as required. Completing both independent tasks displayed Activity saved and the correct 1.3 quiz link. Browser settings were returned to English/dark and the viewport override was cleared.


## Completion update — 16 December 2026

Owner authorized completing the Microsoft voice fallback. All 106 English/Urdu narration segments for 1.3 and 2.1–2.3 now pass tools/check_story_audio.py: decoded non-silent audio, exact script metadata and ordered speech timings. Chapter 2 human dialogue uses a male voice after the requested change to a boy. The internal speaker identifier remains for compatibility; captions say Data explorer. Earlier missing-audio notes describe resolved failures.

Full 1.3 English and Urdu browser runs reached the end and saved completion. Its chapter card displayed 1/3 complete for an isolated test student. Scoped progress tests passed, including separate students and failed-save reporting.

Chapters 2–4 use distinct live articulated 3D male guides, cute clean robots, separate generated rooms and different demonstration step wording. Arms, elbows, hands, legs and approximate speaking mouths follow the narration clock. A task reaches, picks up, carries, places and inspects an example, then holds its final state. Existing computation and records are preserved. These are stylized low-poly live characters, not cinematic video or phoneme-accurate lip sync.

Desktop typecheck, 106-segment audio audit, progress tests, deterministic motion/replay/end-hold assertions and production build passed. Build: C:/Users/Admin/AppData/Local/Temp/learnai-final-story-build. Existing large-bundle warning remains. Chapter 2 3D render was viewed with no console errors/warnings. Final follow-up browser checks could not run because local browser access became unavailable. Chapter 3/4 final visual review, full keyboard matrix, human audio listening and target i3 performance remain unverified. No independent/human finalization is claimed.
# 16 December 2026 — shared player follow-up

All available lectures now share heading, player, controls and footer, starting with 1.1.
Uniform English/Urdu narrator profiles and separate chapter worlds are packaged locally.
Mixed lesson quizzes and the three-warning focus policy are implemented. Detailed current
evidence and review limits are recorded in `docs/player-consistency-review.md`.

## 17 December — activity/quiz and topic alignment

Shared phase layout, quiz cards and Urdu/dark-theme fixes are implemented. Lesson 1.1
now builds AI's meaning, jobs and limits; both the training-example editor and face
scanner are removed from that activity route per the owner's correction. See
`docs/activity-quiz-ui-review.md` for final behavior and verification limits.


## 20 December — dataset import and expanded algorithms

Active builder: Majid, owner-authorized continuation. See plans/remember-teacher-connection.md for algorithms, data limits and verification evidence. Added bilingual guides to lessons 3.1/3.3/4.1; no existing narration was rewritten. Real computations run in workers. Browser checked generated CSV, classification predictions and confusion matrices, regression, clustering/PCA, all guide demos, Urdu dark theme and 390px mobile overflow. Existing progress/account tests passed; this continuation does not claim new physical multi-PC, human usability or complete keyboard/screen-reader testing. Build logs are outside the checkout in Desktop/fyp/.app-backups/resume-*.log.
