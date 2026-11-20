# Workflow

How a task goes from idea to a locked, finished lesson. The rules are in `AGENTS.md`; this file is the working guide.

## 1. Principle

**Every file has exactly one writer and every task has exactly one lock holder.** Do this and most conflicts never happen.

| File | Writer |
|---|---|
| `SPEC.md` (task or lesson) | Planner |
| `RESULT.md` | Builder |
| `TEST.md` | The tester (owner for manual, a fresh AI session for the AI test) |
| `STATUS.md` | The current lock holder |
| `tests/acceptance/**` | Planner (Builder may not edit) |
| `ops/errors/<id>.report.md` | Builder |
| `ops/errors/<id>.diagnosis.md` | Planner |
| `decisions/<date>-<slug>.md` | Whoever decided; helper entries start as `unconfirmed` |

## 2. Lifecycle of a lesson

```
planned
  -> spec-draft       Planner writes the lesson spec and the acceptance tests
  -> spec-approved    The lesson owner reads it and says yes (or asks for changes)
  -> building         Lock moves to the owner's Builder
  -> built            Builder pushes build/L<id>, writes RESULT.md, opens a pull request
  -> manual-tested    The owner plays the whole lesson in Urdu and English, records TEST.md
  -> ai-tested        A fresh AI session reviews and tests it, records TEST.md
  -> finalized        The owner finalizes and locks. The pull request is merged.
```

At any point a lesson can be `blocked` (reason written in `STATUS.md`).

### What each step needs

| Step | Who | Done when |
|---|---|---|
| spec-draft | Planner | `SPEC.md` follows the template; acceptance tests are committed; every question for the owner is listed |
| spec-approved | Owner | Owner has answered the questions and set the status. Nothing is built from a `spec-draft` |
| building | Owner, Builder | Lock is `builder:<owner>`; the Builder starts from the latest `main` |
| built | Builder | Spec commands were run; real output is in `RESULT.md`; pull request is open |
| manual-tested | Owner | The manual checklist in `testing.md` is complete in both languages; bugs found are fixed by the Builder and the checklist is re-run |
| ai-tested | Fresh AI session | The independent test finds no open problem, or each problem is fixed and re-tested |
| finalized | Owner | Status and Lock set to `finalized`; pull request merged by the owner |

### After finalizing

The lesson folder is closed. Nobody edits it. If a bug or an improvement is found later, the owner opens a change request: the lock goes back to a Builder, the change is made, the lesson passes the test steps again, then it is finalized again. Each reopening is written in the `STATUS.md` log.

## 3. Lifecycle of a platform task

Modules (player, stage, widgets, access, dashboards, training) use the same loop with a task id such as `P-player-01` and the statuses `spec-draft`, `spec-approved`, `building`, `built`, `done`. The testing steps are the acceptance tests plus the module suite, and the owner reviews every line. The slice (Phase 1) proves the modules work together.

## 4. Daily rhythm for each member

1. Pull the latest `main`. Read `STATUS.md` of your current task and any new notes.
2. If your task is `spec-approved`, hand the lock to your Builder and start it.
3. The Builder works to the spec. If it asks a question, you answer in the chat; if you cannot, bring it to the group.
4. When the Builder reports `built`, read the diff and `RESULT.md` yourself. You must be able to explain every line.
5. Run the manual test. Record it. Send bugs back to the Builder.
6. When the AI test is clean, finalize.
7. Push your branch daily so work is never only on one machine.

## 5. Git flow

- `main` is protected. Nobody pushes to it. Every merge is a pull request approved by the owner of the path; CI must be green.
- Branches: `plan/<id>` for the Planner, `build/<id>` for a Builder. Ids look like `L1.1` (lessons) or `P-player-01` (platform).
- A lesson is pushed as soon as it is `built`, so the other member can see it, but it is merged only at `finalized`.
- Squash-merge. Commit messages start with the task id: `L1.1: add narration timeline`.
- Rebase only your own branch, daily. Never rewrite shared history.

## 6. Locks

`Lock: none | planner | builder:<member> | finalized` in `STATUS.md`.
- Only the holder edits that folder.
- A handoff is a commit that changes `Lock`.
- No two open tasks may name the same path.
- A lock with no commits for 48 hours is reassigned by the human owner.

## 7. Errors

1. **Report** (Builder): `ops/errors/<id>.report.md` with the command, the full unedited output, expected versus actual, files touched, what was already tried.
2. **Diagnosis** (Planner): exactly one class: `implementation bug`, `contract violation`, `test is wrong`, `spec unclear`, `environment or dependency`, or `cross-module`. Then a fix plan with ordered steps, files and the commands that prove the fix.
3. **Fix:** the Builder by default. The Planner may patch directly only when the change is about 30 lines in one file and the path has `Lock: none`.
4. **Limit:** after two failed fix attempts on one error, stop, write what was learned, and escalate to the owner. `cross-module` and `contract violation` errors always go to both owners.
5. **Verify:** re-run the failing command, then the module suite, then contract validation.

## 8. Questions and decisions

- A Builder with a question stops and asks its human owner. It does not guess.
- A question the owner cannot answer goes to the other member, then to the supervisor if it changes the proposal.
- Decisions are written in `decisions/` (one file each). Helper decisions start as `unconfirmed`; an owner confirms them by editing the status line.

## 9. The weekly slice check

Once the Phase 1 slice exists, it is run every Friday on a clean checkout. A broken slice is fixed before any new feature starts.
