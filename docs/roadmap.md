# Roadmap

No calendar dates yet, because the real deadline is not confirmed (decision D4). The build timeline in the proposal was about 7 months from October 2026, which puts the end near May 2027. That is a rough guess, not a plan. Each phase has an **exit rule**: the next phase does not start until it is met.

## Phase 0: Foundation (now)

Goal: one set of rules, one structure, and the blocking decisions made.

- Approve `AGENTS.md` (both members) and protect `main` on GitHub (D12).
- Decide the blockers for Phase 1: D5 (split), D7 (quiz and gating), D10 (stack), D17 (stage tech and art style).
- Finish the tooling (task P0-02): package workspace and lockfile, real `make test-*` targets, contract validation in CI. The skeleton (CODEOWNERS, layout check, templates) is already in.
- Write the Phase 1 specs and the concept-map skeleton.

Exit: both members approved the contract; blockers decided; CI runs on a pull request.

## Phase 1: Pilot, Lesson 1.1 and the first slice

Goal: prove the whole chain with one lesson, before building more.

- Player with a beat timeline, captions, controls, language switch, RTL.
- Stage with the two rigged characters and their moves.
- The widget host and the one widget Lesson 1.1 needs.
- Quiz stub with the 70% gate.
- A **local progress stub** behind one interface (stores unlocks on this PC only). Accounts, dashboards and sync are deferred to Phase S.
- **Lesson 1.1** built, manually tested, AI tested, finalized and locked.
- **Slice 1:** on a fresh install with the network off, a student plays Lesson 1.1, passes the quiz at 70%, and Chapter 2 unlocks (stored locally).

Exit: Slice 1 runs on a clean checkout with the network off. Lesson 1.1 is finalized. The style, the lesson template and the interaction rules are confirmed by both members from what was actually built.

## Phase 2: Chapters 1 and 2, and the training chain

- Lessons 1.2, 2.1, 2.2 and 2.3. For every lesson Majid builds the scene part and Khuzaima the activity part, side by side.
- **Slice 2:** a dataset goes through the Dataset Builder, the Training API in `scratch` mode, and `predict`. Built by Khuzaima (dataset) and Majid (training) against the contract stubs.
- Reusable widgets discovered in Chapters 1-2 are promoted to `packages/widgets/sim`.

Exit: Chapters 1 and 2 finalized; Slice 2 works end to end.

## Phase 3: Chapters 3 and 4 (the core)

- Chapters 3 (including 3.3, unsupervised) and 4, both members on every lesson (scene part Majid, activity part Khuzaima).
- Quiz levels and gating (D7) fully implemented and tested.

Exit: Chapters 3 and 4 finalized; the full quiz and gating system works with the teacher unlock.

## Phase 4: Chapters 5, 6 and 7

- Chapters 5, 6 and 7, both members on every lesson. Chapter 7 uses Khuzaima's Dataset Builder and Majid's Training Workspace.
- Fine-tune mode added to the training service. Chapter 7 integration test.

Exit: Chapters 5, 6 and 7 finalized; the Chapter 7 chain (dataset to train to test, both modes) passes.

## Phase 5: Chapters 8, 9 and 10

- Chapters 8, 9 and 10, both members on every lesson.
- Chatbot and generation demos work offline or degrade gracefully (D8).

Exit: all 27 lessons finalized.

## Phase 6: Final project, tools guide, hardening

- Final Project Workspace (Khuzaima). AI Applications and Tools Guide (Majid).
- Run on a real lab PC. Pilot with real students if a class is available. Fix what it shows.
- Documentation, committee questions, report, defence.

Exit: success criteria in `project.md` measured and written up.

## Phase S: Accounts, dashboards, sync and the server (deferred)

Decided on 2026-11-20 to design and build later, after the learning path works. Scheduled after Phase 2 is proven, and specified only then.

- Accounts: teacher account, class code, student registration with own ID and password, login.
- Student dashboard and teacher dashboard.
- Sync: local store, sync to a server, conflict rules.
- The server's other jobs, and where it is hosted.
- Decisions that wait for it: D9, D14, D21, D22, D24 (`open-questions.md`).

Exit: the Slice 1 path works with real accounts, both dashboards show the right data, and offline progress syncs without loss. Details are in `access-and-dashboards.md`.

## Cut order, if time runs short `[PROPOSED]`

Cut in this order, one step at a time, each with a `decisions/` entry and a note to the supervisor, because cuts change what the proposal promised:

1. API-based demos in the Tools Guide (keep an offline prompt-engineering activity).
2. Chapters 5 and 8 reduced to one lesson each.
3. Final Project Workspace reduced to a guided template.
4. Teacher dashboard reduced to a results table and an unlock button.

Never cut: the player, the quiz gate, the dataset-to-training-to-predict chain (Chapter 7), Progress unlock, bilingual support.

## Rules of thumb

- One lesson at a time per member. Finish and lock it before starting the next.
- The pilot is slow on purpose. Doing Lesson 1.1 properly is what makes the next 26 fast.
- A broken slice is fixed before anything new starts.
