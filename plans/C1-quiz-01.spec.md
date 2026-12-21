# Chapter 1 quiz and activity continuation

Status: spec-approved by Majid's direct implementation request in chat
Lock: builder:majid
Branch: build/L1.1 (existing Chapter 1 review PR #13)

Owner direction: build a substantial Chapter 1 quiz with proper questions, and
repair activity continuation. Existing delegation permits this session to record
the concrete scope. Owner and independent review remain required before merge.

## Scope and behaviour

- `packages/quiz`: reusable typed MCQ attempt, immutable answer selection,
  question/option shuffling, exact 70% grading and outcome data. Never write unlocks.
- `content/chapters/ch01_what_is_ai/quiz`: 20 original bilingual MCQs about taught
  human learning, Robo examples, errors, handwriting, words/books and fixed rules.
  Existing version-1 quiz-bank schema and concept IDs; no new contracts.
- `apps/desktop/src/features/chapter-01/quiz`: isolated quiz UI, welcome, question
  map, back/next, review before submission, results with explanations and retries.
  Keep answers when navigating/language switching. No chatbot during quiz.
- Desktop routes connect chapter overview, lesson and quiz. Local preview results
  do not claim account storage, Chapter 2 availability or permanent unlocks.
- Repair existing activity adapter continuation: explicit next untested object,
  actionable remaining goal, completed mission navigation and component tests.
  Existing four genuine model-based challenge completion criteria remain intact.
- Necessary package exports/dependency/lockfile wiring and module documentation.
  No edits to AGENTS, contracts, acceptance tests, other member modules or voice.

## Verification

Before implementation add unit/integration tests for 13/20 fail versus 14/20 pass,
incomplete submission rejection, reshuffle without mutation, answer changes,
complete quiz/retry/language UI and the four activity challenges through buttons.
Run npm workspace tests, typecheck, Python dev lint/test-contracts/lesson-build,
and existing P0/P1 acceptance. Post real results in C1-quiz-01.result.md and PR.
Use the existing dependencies only. Keep a 70% outcome separate from unlock state.

Owner follow-up: show previous quiz marks, percentage, status and best on the
chapter quiz card. Save an anonymous browser-preview summary across reloads;
show Not attempted yet when absent. Keep student storage/unlocks in Progress.

## Interactive assessment follow-up (2026-11-24)

Majid requests mixed logical questions and activity-style assessment. Add an
unscored preparation lab to the quiz welcome: sequence human learning, sort
fixed rules versus learning examples, and reason about conflicting labels.
Use drag/drop with equivalent click/keyboard controls, computed feedback and
retry. Retain the existing scored bank and threshold; practice never unlocks.
Keep lab content and UI in separate files with bilingual keyed strings.
Chatbot implementation belongs to Khuzaima: prepare an explicit handoff proposal
for retrieval-based Chapter 1 hints and the quiz lockout. Do not write his module
or represent a shell stub as an implemented chatbot. Scored interactive formats
need a shared schema extension proposal before changing contracts.
