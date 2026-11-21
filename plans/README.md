# Plans

Task specs and proposals. Written by the Planner; the owner of the path approves.

## Naming

- Platform task spec: `plans/<task-id>.spec.md`, for example `P1-player-01.spec.md`.
- Lesson spec: lives in the lesson folder as `SPEC.md` (see `docs/templates/lesson-spec.md`).
- Proposal (a suggested change to `AGENTS.md` or `contracts/`): `plans/proposals/NNNN-slug.md`.
- Builder reports: `plans/<task-id>.result.md`.

Every spec header has `Status`, `Owner`, `Lock`, `Path`, `Contracts used`. No two open tasks may name the same path.

## First tasks (specs not written yet)

| Id | Task | Owner | Needs |
|---|---|---|---|
| P0-01 | Approve `AGENTS.md`, protect `main`, add collaborator | Both | decisions D5, D12 |
| P0-02 | Tooling: package workspace and lockfile, real `make test-*` targets, contract validation in CI (the repo skeleton, CODEOWNERS, layout check, templates are already in). **Spec drafted: `plans/P0-02.spec.md`, acceptance checks in `tests/acceptance/P0-02/`** | Both | D10 |
| P0-03 | Decide the sync rules and the server's other jobs (D21, D24). Deferred to Phase S | Both | none |
| P1-contracts-01 | JSON Schemas: scene, widget, quiz bank, progress events, strings, concept map, constants. **Spec drafted: `plans/P1-contracts-01.spec.md`, acceptance checks in `tests/acceptance/P1-contracts-01/`** | Both | D7, P0-02 |
| P1-contracts-02 | Cross-file content checks: every string id exists, concepts introduced earlier, placeholders match widget outputs, correct option exists, beats in part order (not written yet) | Both | P1-contracts-01 |
| P1-contracts-03 | TypeScript types and a validator package generated from the schemas (not written yet) | Both | P1-contracts-01 |
| P1-player-01 | Beat timeline player, captions, controls, and a visible preview (`python tools/dev.py preview`). **Spec drafted: `plans/P1-player-01.spec.md`, acceptance checks in `tests/acceptance/P1-player-01/`** | Majid | contracts, D17 |
| P1-stage-01 | Stage, the two rigged characters, the eight moves | Majid | D17 |
| P1-shell-01 | App shell, language runtime (Urdu or English voice, Roman Urdu or English captions) | Majid | D10 |
| P1-widgets-01 | Widget host and the widget catalogue for Chapters 1-2 | Khuzaima | contracts |
| P1-quiz-01 | Quiz stub with the 70% gate | Majid | D7 |
| P1-progress-01 | Local progress stub, unlock state, events (behind one interface) | Khuzaima | contracts, D7 |
| S-sync-01 | Local store and sync to a test server (deferred, Phase S) | Khuzaima | D24 |
| S-access-01 | Accounts: teacher account, class code, student registration and login (deferred, Phase S) | Khuzaima | D9, D24 |
| S-student-01 | Student dashboard (deferred, Phase S) | Khuzaima | S-access-01, progress |
| S-teacher-01 | Teacher dashboard (deferred, Phase S) | Khuzaima | S-access-01, progress |
| L1.1 | Lesson 1.1 What is AI? (the pilot): two tasks, `L1.1-scene` and `L1.1-activity` | Majid (scene), Khuzaima (activity) | content decided first, then all P1 tasks above |

The content of Lesson 1.1 is decided first, together with the owners, before its spec is written. Then the lesson spec drives which platform pieces must exist.
