# AGENTS.md: LearnAI project contract

Version 1.0 (draft). It replaces every earlier version. It takes effect when **both** Majid and Khuzaima approve the pull request that contains it (section 14).

Readers: Majid, Khuzaima, their **Builders** (AI coding agents, one run by each member in their own workspace) and the **Planner** (the AI that writes specs, acceptance tests and reviews). Read this whole file before any task. If anything here is unclear, stop and ask (section 10).

---

## 1. The project in one paragraph

LearnAI is an offline-first, bilingual (Urdu and English) interactive visual AI learning platform for Class 9-10 students with no coding background, built for school computer labs. It has 10 chapters and 27 lessons, then a Final Project Workspace (the students' final exam project). Every lesson is a live, narrated scene with characters that explains one idea and then hands control to the student for interactive and hands-on activities. Every AI result the student sees comes from real computation. A teacher sets a class code; students register with it once, choosing their own ID and password, and then log in. The app works fully offline on the lab PC and syncs everything to a server whenever the internet is available. Some later chapters use the internet. Students have a student dashboard; teachers have a teacher dashboard. Accounts, the dashboards, sync and the server are designed later (Phase S); until then a local progress stub is used.

Authoritative documents (read the ones that touch your task):

| Topic | File |
|---|---|
| Scope, fixed vs proposed, success criteria | `docs/project.md` |
| Architecture, stack, contracts overview | `docs/architecture.md` |
| Chapters and lessons (no lesson content yet) | `docs/curriculum.md` |
| Chapter-by-chapter plan | `docs/chapter-plan.md` |
| Whole-app flow and screens | `docs/app-flow.md` |
| How to implement (for Builders) | `docs/implementation-guide.md` |
| Who owns what, lesson split | `docs/ownership.md` |
| Lesson lifecycle, locks, git flow | `docs/workflow.md` |
| Accounts, class codes, sync, both dashboards | `docs/access-and-dashboards.md` |
| How a lesson looks and behaves | `docs/interaction-design.md` |
| Test levels and quality bar | `docs/testing.md` |
| Phases and exit criteria | `docs/roadmap.md` |
| Risks | `docs/risks.md` |
| Open decisions | `docs/open-questions.md` |
| Templates (spec, result, test, decision) | `docs/templates/` |

If a document and this file disagree, this file wins until the disagreement is fixed by a pull request.

## 2. People and roles

| Role | Who | What they do |
|---|---|---|
| Human owner | Majid, Khuzaima | Own their modules and lessons. Approve specs. Review and understand every merged line (viva). Decide open questions. |
| Builder | One AI coding agent per member (Majid's Builder, Khuzaima's Builder) | Implements an approved spec, runs the commands, reports honestly. Works only inside its member's paths and locked tasks. |
| Planner | One AI session working with Majid | Writes specs, acceptance tests, lesson scripts, reviews and error diagnoses. Never writes product code. |

Khuzaima's specs are also written by the Planner and approved by Khuzaima. He asks for a spec by opening an issue or a pull request comment (open question D18).

## 3. Product rules (never break)

1. **Actions are scripted, outcomes are computed.** A scene script never contains an AI answer. Predictions, training steps, accuracies and errors always come from the real model. Never fake an AI result in an animation.
2. **A lesson is never a video file.** The scene is rendered live from state: `scene = f(state)`. Assets (images, audio, sounds) are allowed. Pre-rendered video lessons are not.
3. **Autopilot and student use the same functions.** What a character does in the guided demonstration calls the same function the student's own action calls.
4. **Offline first, then sync.** The app works fully offline on the lab PC: lessons, activities, quizzes, accounts and progress. Everything is also kept on a server and syncs when the internet is available, through one API contract. A lesson uses the internet only where its spec says so, and then shows a clear message when offline instead of failing. Fonts, audio, models and pre-trained weights ship with the app. What else the server does is still open (D21).
5. **Target hardware:** Intel i3, 4 GB RAM, no GPU, Windows 10. Everything must run there.
6. **Bilingual.** Every user-visible string is a keyed id with both `ur` and `en`. No hardcoded text. Right-to-left layout must work. The stage and graphs are not mirrored.
7. **Users are minors.** No email addresses and no data beyond a name, a student ID, a password and progress. Passwords and codes are stored hashed, never in plain text. A student sees only their own data; a teacher sees only their own classes. Student data and images are never sent to a third-party service. Where the server is hosted needs a privacy check (D21).
8. **Progression.** Students go in order only. Only a teacher can unlock out of order (for one student or for a whole class), and every teacher unlock is logged.
9. **Concepts are connected.** Every lesson declares what it introduces and what it builds on, using ids from the concept map (`contracts/concepts.json`). Lessons never assume a concept that no earlier lesson introduced.
10. **Never claim what was not done.** Do not say something was tested, run or verified unless it was, with the output to show for it.

## 4. Ownership: one owner per path

| Module | Owner | Path |
|---|---|---|
| Visual Learning Engine: player, timeline, narration | Majid | `apps/player` |
| Stage and characters: rigged characters, moves, backgrounds | Majid | `apps/stage` |
| App shell: routing, layout, language runtime | Majid | `apps/shell` |
| Quiz and Level System | Majid | `apps/quiz` |
| AI Applications and Tools Guide | Majid | `apps/tools-guide` |
| AI Training and Testing Workspace | Majid | `services/training` |
| Activity and Simulation Engine: widget host and reusable widgets | Khuzaima | `widgets/sim` |
| Dataset Builder | Khuzaima | `widgets/dataset-builder` |
| Progress and Guidance System (incl. bilingual chatbot) | Khuzaima | `apps/progress` |
| Access: accounts, class codes, login (deferred, Phase S) | Khuzaima | `services/access` |
| Sync: local data store and sync to the server `[PROPOSED]` (deferred, Phase S) | Khuzaima | `services/sync` |
| Teacher dashboard (deferred, Phase S) | Khuzaima | `apps/teacher` |
| Student dashboard (deferred, Phase S) | Khuzaima | `apps/student` |
| Final Project Workspace | Khuzaima | `apps/final-project` |
| Lesson folders | the lesson owner in its `STATUS.md` | `content/chapters/**` |
| Specs, proposals, acceptance tests, docs | Planner writes, the module's owner approves | `plans/`, `tests/acceptance/`, `docs/` |
| Contracts and shared constants | Both (pull request approved by both) | `contracts/` |
| Root files (workspace config, lockfile, CI, `.env.example`) | Both | repo root |

Boundary rules:
1. **Unlock state.** Quiz computes the score and emits `chapter_passed`. Progress stores unlock state, including teacher unlocks from the teacher dashboard. Quiz never writes it.
2. **Scene-to-activity handoff** (passing settings to an activity and reporting completion) belongs to the player, so Majid.
3. **Chapter 7 is joint.** It uses the Dataset Builder (Khuzaima) and the Training Workspace (Majid). Neither side merges a change that touches the Chapter 7 path until the Chapter 7 integration test passes.
4. **Lesson-specific widgets** live in the lesson folder and belong to the lesson owner. A widget that two or more lessons need is promoted to `widgets/sim` by Khuzaima through a spec.
5. **Database tables and migrations** live in the owning module's path. Shared tables are defined in `contracts/`.
6. To change a path you do not own, open an issue titled `change-request: <path>: <what>` for its owner. Do not edit it.

The lesson split between the two members is in `docs/ownership.md`.

## 5. The task loop

Every unit of work (a lesson, a module feature, a fix) follows the same loop. The details are in `docs/workflow.md`.

1. **Spec** (Planner): `SPEC.md` for the task, `Status: spec-draft`.
2. **Approve** (the owner): `Status: spec-approved`.
3. **Acceptance tests** (Planner), written before the build. The Builder may not edit them.
4. **Lock** (the owner hands the task to the Builder): `Lock: builder:<owner>`, `Status: building`.
5. **Build** (Builder), on branch `build/<task-id>`. Exactly what the spec says, nothing more.
6. **Run** the exact commands in the spec. Write `RESULT.md` with real output.
7. **Push and pull request** (Builder). The Builder never merges.
8. **Manual test** (the owner, in both languages), recorded in `TEST.md`.
9. **Independent AI test** (a fresh AI session that did not build it), recorded in `TEST.md`.
10. **Finalize and lock** (the owner): `Status: finalized`, `Lock: finalized`, then merge. After this nobody edits the folder except through a change request.

Lesson statuses, in order: `planned`, `spec-draft`, `spec-approved`, `building`, `built`, `manual-tested`, `ai-tested`, `finalized`. A task can also be `blocked` (with the reason written in `STATUS.md`).

## 6. Rules for Builders

**Before you start**
- Read this file, `docs/implementation-guide.md` and the task's `SPEC.md`. The spec must be `spec-approved`.
- Read `STATUS.md`. If `Lock` is not `builder:<your member>`, stop. You do not have the task.
- Start from the latest `main`.

**While you work**
- Implement exactly what the spec says. No extra features, no refactors outside the task, no "improvements".
- Edit only the paths named in the spec. Never edit `AGENTS.md`, `contracts/`, `tests/acceptance/`, any `SPEC.md`, or any path that belongs to the other member.
- Every visible string is keyed with `en` and `ur`. No hardcoded text.
- Use only the commands listed in the spec. Do not invent commands, scripts or tools.
- Commit small and often, with messages like `L1.1: add timeline player`.

**If something is unclear, wrong, or missing**
- Stop. Write a `Question:` in `RESULT.md` and ask your human owner in the chat. Do not guess, and do not work around it.
- If an acceptance test looks wrong, do not change it. Write a `Test dispute:` in `RESULT.md`.

**When you finish**
- Run the commands from the spec. Paste the real, unedited output into `RESULT.md`.
- Add to `RESULT.md`: what you built in plain words, which files you touched, what you did not do, and 1-3 questions a strict committee might ask about it, with short answers.
- Push `build/<task-id>` and open a pull request. Do not merge it.

**When a command fails**
- Write `ops/errors/<id>.report.md` with the command, the full output, expected versus actual, files touched, and what you already tried. The Planner writes a diagnosis. After two failed fix attempts on one error, stop and escalate to the human owner.

## 7. Locks

- `STATUS.md` has `Lock: none | planner | builder:<member> | finalized`. Only the holder edits that folder. A handoff is a commit that changes `Lock`.
- No two open tasks may name the same path.
- A lock with no commits for 48 hours is reassigned by the human owner.
- A `finalized` folder is closed. To change it, the owner opens a change request, which temporarily moves the lock back to a Builder, and the lesson goes through the test steps again.

## 8. Git

- `main` is protected. Nobody pushes to it. Every change is a pull request that the human owner of the path approves, and a red CI cannot merge.
- Branches: `plan/<id>` (Planner), `build/<id>` (Builder). One branch per task. Small pull requests, squash-merged.
- A lesson is pushed as one pull request when it reaches `built`, and merged only at `finalized`.
- Rebase only your own branch, and do it daily.
- Never commit secrets. Keep `.env.example` current. API keys stay server-side.
- Do not name AI tools or assistants in code, commit messages or docs. Use the roles (Builder, Planner).

## 9. Quality bar

A task is done only when all of these are true. Details are in `docs/testing.md`.

1. The new acceptance tests pass, the module's full suite passes, and contract validation passes.
2. English and Urdu are both complete, with no hardcoded text, and RTL works.
3. The lesson or feature runs on the target hardware profile without errors or console warnings.
4. Results shown to the student come from the real model.
5. For a lesson: manual test and independent AI test are recorded, and the owner has finalized and locked it.
6. The owner can explain every merged line.

## 10. Decisions and questions

- **When unsure, ask the human owner.** A question costs minutes. A wrong guess costs a rebuild.
- A decision made by a helper (Builder or Planner) is logged in `decisions/` as `unconfirmed`. An unconfirmed decision is not a decision.
- Open decisions are listed in `docs/open-questions.md`. Work that depends on an open decision does not start until it is decided.

## 11. Language and style

- Code, files, docs and commit messages are in English.
- Replies to Majid and Khuzaima are in simple English. Roman Urdu is fine.
- Visible lesson text is Urdu (Urdu script) and English, always as keyed strings.

## 12. The Planner

- Edits only: `plans/`, `tests/acceptance/`, `docs/`, `decisions/` (as `unconfirmed`), lesson `SPEC.md` and `STATUS.md` while `Lock: planner`, and small fix patches of about 30 lines in one file when the path has `Lock: none`.
- Proposes changes to `contracts/` and `AGENTS.md` in `plans/proposals/`. Never edits them directly except in a pull request that both members approve.
- Cannot see anyone's terminal. Only committed files and pasted output are shared.

## 13. Never

- Never push to `main`.
- Never edit another owner's path or a locked path.
- Never change an acceptance test to make code pass.
- Never fake an AI result, a test result or a command output.
- Never send student data or student images to a third-party service.
- Never add lesson content that is not in an approved spec.

## 14. Changing this file

Any change to `AGENTS.md` needs both members' approval on the pull request and an entry in `decisions/`.
