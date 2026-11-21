# Workflow

How a task goes from idea to a locked, finished lesson. The rules are in `AGENTS.md`; this file is the working guide.

## 1. Principle

**Every file has exactly one writer and every task has exactly one lock holder.** Do this and most conflicts never happen.

| File | Writer |
|---|---|
| `SPEC.md` (task or lesson) | Planner |
| `RESULT.md` (platform task), `RESULT.scene.md` and `RESULT.activity.md` (lesson parts) | The Builder of that task or part |
| `TEST.md` | The tester (owner for manual, a fresh AI session for the AI test) |
| `docs/lesson-status.md` | Each part's status and lock, one table per member |
| `tests/acceptance/**` | Planner (Builder may not edit) |
| `ops/errors/<id>.report.md` | Builder |
| `ops/errors/<id>.diagnosis.md` | Planner |
| `decisions/<date>-<slug>.md` | Whoever decided; helper entries start as `unconfirmed` |

## 2. Lifecycle of a lesson

```
planned
  -> spec-draft       Planner writes the lesson spec and the acceptance tests
  -> spec-approved    Each owner approves his part and both approve the interface
  -> building         Each part's lock moves to that owner's Builder (both parts are built at the same time)
  -> built            Each Builder pushes build/L<id>-scene or build/L<id>-activity, writes its result file, opens a pull request
  -> manual-tested    Both owners play the whole lesson (both parts, no stubs) in Urdu and English, record TEST.md
  -> ai-tested        A fresh AI session reviews and tests it, records TEST.md
  -> finalized        Both owners finalize and lock. The pull requests of both parts are merged.
```

At any point a lesson can be `blocked` (reason written in `docs/lesson-status.md`).

### What each step needs

| Step | Who | Done when |
|---|---|---|
| spec-draft | Planner | `SPEC.md` follows the template; acceptance tests are committed; every question for the owner is listed |
| spec-approved | Both owners | Each owner has answered the questions for his part and both approved the interface. Nothing is built from a `spec-draft` |
| building | Each owner, his Builder | The part's Lock is `builder:<owner>`; the Builder starts from the latest `main` |
| built | Builder | Spec commands were run; real output is in the part's result file; pull request is open |
| manual-tested | Both owners | The manual checklist in `testing.md` is complete in both languages; bugs found are fixed by the Builder and the checklist is re-run |
| ai-tested | Fresh AI session | The independent test finds no open problem, or each problem is fixed and re-tested |
| finalized | Both owners | Status and Lock of both parts set to `finalized`; each owner merges the pull request of his part |

### After finalizing

The lesson folder is closed. Nobody edits it. If a bug or an improvement is found later, the owner opens a change request: the lock goes back to a Builder, the change is made, the lesson passes the test steps again, then it is finalized again. Each reopening is written in the `docs/lesson-status.md` log.

## 3. Lifecycle of a platform task

Modules (player, stage, widgets, access, dashboards, training) use the same loop with a task id such as `P-player-01` and the statuses `spec-draft`, `spec-approved`, `building`, `built`, `done`. The testing steps are the acceptance tests plus the module suite, and the owner reviews every line. The slice (Phase 1) proves the modules work together.

## 4. Daily rhythm for each member

1. Pull the latest `main`. Read your row in `docs/lesson-status.md` for your current task and any new notes.
2. If your task is `spec-approved`, hand the lock to your Builder and start it.
3. The Builder works to the spec. If it asks a question, you answer in the chat; if you cannot, bring it to the group.
4. When the Builder reports `built`, read the diff and your result file yourself. You must be able to explain every line.
5. Run the manual test. Record it. Send bugs back to the Builder.
6. When the AI test is clean, finalize.
7. Push your branch daily so work is never only on one machine.

## 5. Git flow

- `main` is protected. Nobody pushes to it. Every merge is a pull request approved by the owner of the path; CI must be green.
- Branches: `plan/<id>` for the Planner, `build/<id>` for a Builder. Ids look like `L1.1-scene` and `L1.1-activity` (lesson parts) or `P-player-01` (platform).
- Each lesson part is pushed as soon as it is `built`, so the other member can see it, but the parts are merged only when the lesson is `finalized`.
- Squash-merge. Commit messages start with the task id: `L1.1: add narration timeline`.
- Rebase only your own branch, daily. Never rewrite shared history.

## 6. Locks

`Lock: none | planner | builder:<member> | finalized` in `docs/lesson-status.md`.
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

### 8a. Builder and Planner talk through the repo

The human owner should not have to carry messages between the Builder and the Planner. Decided by Majid on 2026-11-21. This extends the rule above and section 6 of `AGENTS.md` (see `plans/proposals/2026-11-21-builder-planner-channel.md`).

1. **One draft pull request per task is the channel.** The Builder opens a draft PR from `build/<task-id>` when it starts and keeps it open until the task is done.
2. **The Builder posts a short comment** (one or two lines, starting `[Builder]`) when it starts, when it finishes each step of the spec, when it is blocked, and when it is done. Every comment says which of these it is: `status`, `question`, `blocked` or `done`.
3. **A question** says what is unclear, the options the Builder sees, and the default it would take. The Builder stops on that point only, does not guess, and carries on with the parts that do not depend on the answer.
4. **The Planner answers** in a comment starting `[Planner]`. If the answer changes the spec, the Planner commits the change to the spec first and names the commit, and the Builder re-reads the spec. A disputed test is ruled on in the same thread.
5. **The Builder goes to the human owner only** when the question is about scope, the deadline or a choice only a human can make, or when the Planner has not answered. Anything the Planner can answer from the repo goes to the Planner first.
6. **If the Builder cannot comment on a PR,** it writes the same lines at the top of `plans/<task-id>.result.md` under `## Status log`, newest first, and pushes after each entry.
7. **The final report** is still `plans/<task-id>.result.md`.
8. **A limit to know about.** The Planner answers only while a session is open, and has no clock. The owner wakes it by writing "check the PR". The owner can also see every comment on the PR without asking anyone.
9. **Keep running; nobody carries messages.** The Builder never ends its turn just to wait for an answer or for the owner. It reads the PR comments itself (`gh api repos/<owner>/<repo>/issues/<pr>/comments`) before every step, and while it waits it works on the parts that do not depend on the answer, then checks again every five minutes.
10. **Default after 20 minutes.** If a `question` has had no `[Planner]` reply for 20 minutes and the Builder gave a recommended default, it takes that default, posts `[Builder] status: took the default for <question>`, and carries on. The Planner can overrule later and the change stays small. This does not apply to scope, the deadline, anything in `contracts/` that the spec does not already allow, or anything hard to undo: for those the Builder posts `blocked` and works on something else.
11. **When the Builder stops.** Only when the task is done (it marks the PR ready for review and posts `done`), or when it is blocked on a human choice and has no independent work left. It then posts one `[Builder] blocked` comment saying exactly what it needs, and ends.

## 9. The weekly slice check

Once the Phase 1 slice exists, it is run every Friday on a clean checkout. A broken slice is fixed before any new feature starts.
