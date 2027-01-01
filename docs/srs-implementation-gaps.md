# Implementation gaps against locked SRDS

Baseline: docs/requirements/LearnAI-SRDS.pdf, locked 26 November 2026. These are implementation gaps, not proposed changes to requirements. This is an initial review, not a claim of exhaustive compliance.

| Requirement | Existing gap | Owner / next action |
|---|---|---|
| FR-LNG-003 | Chapter 2 assessment currently follows Urdu interface; chapter assessments must be in English. | Majid: align assessment presentation after cleanup. |
| FR-LNG-002 | Latin text depends on system fonts and bundled Urdu font is Naskh rather than the specified Nastaliq style. | Majid: bundle appropriate licensed fonts; preserve voice assets. |
| FR-LES-003/005/007 | Playback controls differ between lessons; complete position recovery and verified caption/audio synchronization are not established. | Majid: lesson-by-lesson scene work and tests. |
| FR-LES-006 | Selected supplementary explanatory video content/controls are not yet supplied. | Majid: include in approved content plan. |
| FR-QUZ-001 | Lesson practice is untimed, stored under `practice.*` and never becomes a chapter attempt or unlock input (`packages/quiz/tests/practice-no-progression.test.ts`); the practice intro now says so. Chapter-side timing and scoring belong to the engine (Khuzaima). | Majid: separate practice and chapter assessment flow. |
| FR-QUZ-005 | `selectNextAttempt` (packages/quiz) implements and tests the one-third same-concept replacement rule. It is not yet used by the chapter quizzes because each bank (20 items) equals the attempt size; the banks must grow before it has effect. | Majid: expand bank and implement coverage-aware selection. |
| FR-QUZ-008 | Chapter 1 quiz now emits `learnai:assessment-record` (responses, each change, time per item, concepts, reason) built by `createResponseLog`; storing it is Progress (Khuzaima) and other chapter quizzes still need wiring. | Majid: assessment event adapter; Progress storage remains Khuzaima. |
| FR-QUZ-009 | Guide is blocked only while a chapter attempt is active (question or review) and returns on the result page; covered by `packages/progress/tests/guide-availability.test.tsx`. Re-check on the target machine before claiming. | Shared interface: Majid UI event boundary; Khuzaima engine behaviour. |
| FR-PRG-001..011 | Preview local storage and open chapter links are not full progress permissions, teacher grants, flashcards, revision persistence or ordered access. | Khuzaima: report only; no new behaviour in cleanup. |
| FR-ACC-001..010 | Passwordless role/code preview is not teacher setup, password login, lockout, scoped class permissions, import/export or sync. | Khuzaima: no authentication compliance claim. |
| FR-CHB-002..005 | Current curated matching lacks full follow-up/clarification and all-curriculum content. | Khuzaima: handoff; retain existing behaviour during cleanup. |
| FR-DSB-001..007 | Checks (005), 70/15/15 split (006), keyboard pick-up and drop (003) and IndexedDB save (007) exist with 55 tests in packages/widgets/dataset-builder; end-to-end acceptance on the target machine is not done. | Khuzaima; Chapter 7 integration required. |
| FR-TRN-001..008 | Partial: Training Lab fits prepared Dataset Builder samples with the built-in engine, seven scikit-learn classifiers, or the PyTorch CPU neural network. The desktop app starts the loopback service when a Python engine is used. The standard package uses an installed Python environment. The optional Windows portable build includes the CPU training runtime. | Majid: finish remaining Chapter 7 requirements. |
| FR-TLG-001..004 | Tool families, prompt guidance and scenario practice exist; an outside-tool checklist (account, age, cost, privacy) and a six-step GitHub walk-through were added. Image/video tool walk-throughs and a GitHub sign-off by the supervisor are still open. Urdu text not native-reviewed. | Majid content and tools-guide work. |
| FR-FPW-001..008 | Workspace page (#/final-project) with options, five milestones, documentation fields, file-name records, GitHub link rule, one-time submission with confirmation and the stated rubric; model tested. Not built: walkthrough video and written manual (003), real file upload (006: names and sizes only), teacher-side assessment view (008). | Khuzaima; no new feature work authorized in cleanup. |
| NFR performance/security/testability | Target-machine measurements, real identity separation, transactional records and exhaustive acceptance coverage are not established. | Verify by module; never label the prototype compliant. |

The locked PDF includes 15 sequence diagrams and an assessment state diagram. Do not apply earlier chat requests about diagram count to revise this baseline. Requirements remain unchanged.
