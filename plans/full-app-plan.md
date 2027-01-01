# Full app plan (from 2 January 2027)

Goal: a running LearnAI covering the locked SRDS, built one step at a time. Each step has code, tests, a rendered check and a CI-green PR before the next begins.

Rules
- Colours stay as they are. Layout, components and behaviour may change.
- Steps in Khuzaima's modules (accounts, progress, Dataset Builder, Final Project) are opened as PRs and are not merged until he has reviewed them.
- Changes that differ from the locked SRDS are written in `docs/proposed-srs-amendments.md` and need supervisor approval.
- No rankings, leagues or public leaderboards: users are minors.
- Chapters 5+ stay locked until the audio is recorded on the owner's laptop and the Urdu is reviewed by a native speaker.
- Nothing here claims full SRDS compliance. A requirement counts as done only with a test or a screenshot as evidence.

Order
1. FR-LES-003/005/007 — one playback control set, position recovery.
2. FR-QUZ-009 and quiz intro — guide access after submit, before-you-start card, breadcrumb.
3. FR-QUZ-001 — lesson practice separate from chapter assessment.
4. Weak topics and mistakes review after a quiz; FR-QUZ-005/008 selection and events.
5. Home daily plan; chatbot follow-ups (FR-CHB); tools and GitHub guide (FR-TLG).
6. Khuzaima's modules: flashcards and progress (FR-PRG), Dataset Builder (FR-DSB), Final Project (FR-FPW), accounts (FR-ACC) — PRs left open.
7. Non-functional checks on the target laptop (speed, security) before any claim.
