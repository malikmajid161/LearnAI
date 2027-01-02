# Build log

One entry per finished step, newest last. Each entry says what changed, the evidence, and what is still not done, so the documentation can be written from this file. Entries record facts only: a check that was not run is listed as not run.

Decision owners: Majid (product, learning content, quizzes, Home, Revision, Final Project screens, tools guide), Khuzaima (accounts, progress, Dataset Builder, Final Project rules). Requirement changes are recorded in `proposed-srs-amendments.md`; gaps against the locked SRDS are in `srs-implementation-gaps.md`.

| Date | PR | Step | Evidence | Not done or not checked |
|---|---|---|---|---|
| 2027-01-02 | #120 | SRS amendment A-001 (assessments in both languages) written as a proposal | Reviewed as text | Not discussed with supervisor or teammate |
| 2027-01-02 | #121 | Full-app plan (`plans/full-app-plan.md`) | Reviewed as text | — |
| 2027-01-02 | #122 | Lessons resume where the student stopped; one set of playback speeds | 5 unit tests; lesson 2.1 checked in a browser | Screen reader not tested |
| 2027-01-02 | #123 | "Before you start" card on chapter and lesson quizzes | Rendered light desktop and dark 390px | Chapter quiz welcome card not seen in a browser (guest view is locked) |
| 2027-01-02 | #124 | Proof that practice never changes chapter progress (FR-QUZ-008) | 2 tests | — |
| 2027-01-02 | #125 | Next-attempt selection and assessment record | 6 tests | Banks have 20 items so selection has no effect yet; record wired to Chapter 1 quiz only |
| 2027-01-02 | #126 | Home shows up to three lessons worth another look | Rendered dark 390px with seeded scores | — |
| 2027-01-02 | #127 | GitHub guide and outside-tool checklist | Rendered English light and Urdu dark 390px | Urdu text unreviewed by a native speaker |
| 2027-01-02 | #128 | Revision flashcards (spaced review) | 4 unit tests; persistence checked in a browser | Merged without the teammate's review |
| 2027-01-02 | #129 | Final Project workspace (milestones, repo rule, one submission, rubric) | 5 unit tests; submit flow checked in a browser | Merged without the teammate's review; file upload stores name and size only; no teacher view; no walkthrough video |
| 2027-01-02 | #130 | Server: teacher chapter/lesson grants, recorded and audited | 5 server tests | — |
| 2027-01-02 | #131 | App applies grants (fetched on each sync, validated, kept offline) | 5 unit tests; sign-in test updated | Only chapters 2 to 4 are gated, so only they are affected |
| 2027-01-02 | #132 | Teacher screen to give and take back access; server can remove a grant | 73 server tests, component test; checked in a browser against a local server, light and dark 390px | Contrast not measured; Urdu layout not seen; lesson grants stored but no lesson gate reads them |
| 2027-01-02 | #133 | Removed invented model confidences ("94% sure") from stories and two narration lines (FR-ACT-009); guard test | Guard checked against the old text | Two narration clips must be re-recorded with `record-lesson-voices.bat`; scripted story outcomes remain (see A-002) |
| 2027-01-02 | #134 | SRS amendments A-002 and A-003 as proposals | Reviewed as text | Not discussed with supervisor or teammate |
| 2027-01-02 | #135 | Tests for Chapter 3 and 4 activity maths and scene settings (FR-ACT-002/004/005) | 16 new tests; 11 deliberate code faults are all caught now (one slipped past the first version of a test and was fixed) | FR-ACT-006 not checked in the screen; Chapters 1, 2 and 5 to 10 activities not audited further |
| 2027-01-02 | #136 | Checked FR-ACT-006 in the running Lesson 4.3 screen; recorded the result and proposed amendment A-004 | Browser check: scene setting 9 becomes 3 after leaving and returning; practice starts at 1 | Only Lesson 4.3 checked; not built, because keeping inputs would change the prediction task; needs supervisor decision |
| 2027-01-02 | #138 | Standalone LessonVoice component (voice commands in English and Urdu, editable dictation) for handoff #137 | 10 tests with a fake recogniser; 5 deliberate faults all caught; tsc clean | Not wired into any player. No real microphone, browser or desktop run. On-device recognition (processLocally) availability in Chrome and in the desktop app is unverified; where missing, the component reports voice as unavailable. Urdu phrases not reviewed by a native speaker |
| 2027-01-02 | branch p17-lesson-labs (off #140 head 98512f3) | Batch 1 of lesson labs: read all 25 experiments at both ends and at ties; fixed 2.3 explanation that contradicted its result, tie wording in 1.3 and 3.3, unfinished sentence in 6.1 (English and Urdu) | 3 new tests, 3 deliberate faults caught; tsc clean; 330 tests pass; build passes; real player opened for 2.3 (English light 1280), 3.3 and 4.1 (Urdu dark 360): no horizontal overflow, no console error | Locked lessons (5, 6, 8, 9, 10) not opened in the product and not bypassed; 1.1 lab not reached in the browser within 110 s (first part is long), covered only by fixtures; no narration changed, so no re-recording needed; Urdu wording not reviewed by a native speaker; teacher review not done |
