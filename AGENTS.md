# Current interface and activity handoff — 16 December 2026

Owner-authorized work: publish this reviewed integration to main. Khuzaima is responsible for activities across all chapters. Follow `ACTIVITY_DESIGN_HANDOFF.md` for the current interface, integration and per-activity verification requirements. Existing engine and student data must be preserved. The runnable app is `app/`; `apps/desktop/` is retained legacy documentation/source, not the current launch path. User instructions take precedence over older constraints below.

# AGENTS.md: LearnAI project contract

## Module ownership and activity handoff — owner clarification, 6 December 2026

Majid's primary scope is lesson visual learning and quizzes. Khuzaima's primary scope is activities throughout every chapter, including Chapter 1 and Chapter 2 lessons 2.1, 2.2 and 2.3.

All activity tasks are assigned to Khuzaima, with Activity lock: builder:khuzaima. A lesson-level or chapter-level builder:majid lock applies only to Majid's lesson and quiz work. It does not reserve activity source, activity content, activity integration or activity completion storage for Majid. Built status is a review status, not an editing prohibition.

The owner explicitly authorizes Khuzaima to delete, replace and rebuild existing activities across chapters, including Chapter 2. This is the requested handoff and approved activity task. No additional handoff from Majid is required. Either joint owner may authorize edits across modules. Coordinate only actual simultaneous edits to the same files.

For activity deletion, remove obsolete activity implementation and entry points or show a clear unavailable state until replacement. Preserve lesson visual learning and quizzes. Deleting activity implementation does not authorize deleting student records or quiz attempts. Use existing Progress APIs for any activity completion changes and verify affected routes and builds.

This clarification supersedes conflicting activity scope, lock and approval wording in older specifications, plans and ownership tables.


## Current owner authorization — 6 December 2026

Majid and Khuzaima are joint owners of the whole project. Module assignments describe primary responsibility. Either owner may authorize changes in any project module, and either owner's coding assistant may carry out those changes.

An explicit owner instruction authorizes the requested task. Existing builder locks and old scope exclusions must be reconciled with that instruction. Locks coordinate concurrent edits. A lock of none means the task is available to claim. Record the active builder before editing. If another builder is actively editing the same files, coordinate the overlapping work.

The owner has authorized removing the old standalone Lesson 1.1 activity and Lesson 1.2 activity placeholder, so Khuzaima can rebuild activities. Preserve lesson visual learning, quizzes and stored records. New activities must follow existing computed-outcome, bilingual and progress contracts.

Owner-authorized publication to main is permitted. Auto-merge availability does not authorize merging every PR. Preserve history and verify changes before publishing.

These instructions supersede conflicting ownership, lock, task-approval and publication restrictions elsewhere in repository documentation. They do not waive correctness, verification or student-data requirements.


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
| How to implement (for Builders) | `docs/implementation-guide.md` |
| Who owns what, the two parts of every lesson | `docs/ownership.md` |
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
| Human owner | Majid, Khuzaima | Own their modules and their part of every lesson. Approve specs. Review and understand every merged line (viva). Decide open questions. |
| Team lead | Majid | Does the initial planning: roadmap, chapter plan, first specs and the decisions to settle. The approval rules in sections 5 and 14 do not change: Khuzaima still approves specs for his paths, and both approve changes to this file. |
| Builder | One AI coding agent per member (Majid's Builder, Khuzaima's Builder) | Implements an approved spec, runs the commands, reports honestly. Works only inside its member's paths and locked tasks. Implementation is done separately by each member. |
| Planner | One shared role: both members use the same Planner, each in their own session, under the rules in this repo | Writes specs, acceptance tests, lesson scripts, reviews and error diagnoses. Never writes product code. |

Khuzaima asks the Planner for his specs and reviews in his own session, and approves them himself. A Planner session remembers nothing from earlier sessions: only committed files carry over, so this file and the docs are its memory.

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

## 3A. The engine: how a lesson runs

This is the contract between the player, stage, widgets, quiz, progress and the training service. Exact file formats are fixed by the schemas in `contracts/` (task P1-contracts-01); until then the behaviour below is what counts. The technology is in `docs/architecture.md` section 4 (D10) and is not repeated here.

### Parts and their limits

| Part | Path | Does | Never does |
|---|---|---|---|
| Player | `packages/player` | Loads the scene file, runs the beat lifecycle and the clock, plays narration and captions, calls the stage, mounts widgets, handles the controls, hands over to the activity, emits progress events, publishes `lesson_context` | Draw characters, compute AI results, store progress, score quizzes |
| Stage | `packages/stage` | Draws background, characters and objects from scene state, performs named moves | Know about lessons, language or AI |
| Widget host and widgets | `packages/widgets/sim`, lesson `widgets/` | Mount a widget, route its events, compute the response to student input from a real model | Read player state, navigate, write progress |
| Language runtime | `apps/desktop` | The only place that picks the language, text direction, font and string | Hold lesson content |
| Training service | `services/training` | Real training and prediction | Draw anything |
| Quiz | `packages/quiz` | Shows questions, scores, shows the explanation for every wrong answer, emits `quiz_submitted` and `chapter_passed` | Write unlock state |
| Progress | `packages/progress` | Stores events and unlock state (the only writer), runs the chatbot | Play lessons |

### The scene and the beat

- A lesson is one scene file with ordered beats. Beat types map to the lesson parts: `example` is x.y.1, `simple` x.y.2, `technical` x.y.3, `activity` x.y.4.
- A beat has narration (string ids and audio per language), an animation (a scene-state spec), an optional widget, reactions, and an advance rule (`studentAction` or `timer`).
- The timeline (which beats exist and their order) is fixed by the file. Student input changes what a widget computes and which reaction line is spoken. It never changes the beats.

### Beat lifecycle

`pending` then `entering` then `playing` then (`waiting`) then `done`.
- `entering`: the stage is set to the beat's start state and its widget is mounted.
- `playing`: narration, captions and animation run on one clock.
- `waiting`: only for `studentAction` beats. The clock stops and the student acts. It ends when the widget calls `onComplete` or the required action happens.
- `done`: `beat_completed` is emitted and the next beat enters. A `timer` beat is done when narration and animation have finished plus `ms`.
- Controls (see `docs/interaction-design.md`): pause stops the clock, audio and animation; speed changes the clock only; back one beat and repeat return to `entering` with the stage and widget at that beat's start state (no progress event is undone); next works on a beat already `done`, otherwise only when the beat reaches `done`; hint opens the chatbot and does not change the beat.

### State

Scene state is: current beat, phase, clock, stage state, each widget's state, language, student inputs and random seeds. The same state gives the same picture. Any randomness uses a seed saved in the state, so a repeat or a test gives the same result. Switching language keeps the state, re-resolves the strings, switches the audio and restarts the current beat's narration in the new language.

### Actions: autopilot and student

Everything that happens in a beat is an action: `performAction(target, name, args)`. The guided demonstration scripts actions. The student's own interface issues the same actions through the same function. A script never contains a result.

### Reactions and numbers

A widget returns its result and an `outcomeId` computed from that result (for example `low_accuracy`). The player speaks `reactions[outcomeId]`. A number in narration (an accuracy, a count) is a placeholder filled from the real result at run time, never typed text. `[PROPOSED]` The placeholder syntax is set in P1-contracts-01.

### Widgets and the hand-off to the activity

- A widget receives `{ lang, initialState, config }` and emits `onChange(state)` and `onComplete(result)`, with `result = { score: 0..1, attempts, details }`.
- The player passes the settings from earlier beats into the activity widget, shows it, and on `onComplete` emits `activity_completed {score, attempts}`. A lesson is complete when all its beats are `done`. Whether an activity must reach a score is stated in that lesson's spec.
- A widget that fails is isolated: the lesson shows a message with a retry, the error is logged, and the rest of the lesson keeps working.
- A widget reaches the training service only through the Training API contract.

### Stage and characters

The stage draws from scene state only. Characters are rigged (named parts and joints) with these moves: `idle`, `listen`, `walk`, `reach`, `pick up`, `carry`, `place`, `react`. Moves are called by name. An unknown move name is caught by contract validation, not at run time. The stage is never mirrored in right-to-left mode; captions, panels and controls are.

### Narration, captions, language

Every visible string is a keyed id with `ur` and `en`, resolved by the language runtime only. Captions are always on, two lines at most, and always match the audio language. If an audio file is missing, captions run on a timer, the lesson continues and the defect is logged. Audio files are `audio/<lang>/<beat>.mp3`, ASCII names.

### Quiz and gating

The quiz reads the chapter bank, scores the answers, shows the explanation for every wrong answer, emits `quiz_submitted`, and emits `chapter_passed` when the score is at least `PASS_THRESHOLD` (0.70). Only Progress writes unlock state. Lesson quizzes are practice (tracked, no gate); only the chapter quiz gates the next chapter; retries are unlimited and the questions are reshuffled (D7).

### Progress events and lesson context

The player emits the events listed in `docs/architecture.md` section 3 and publishes `lesson_context {chapter, lesson, beat, widgetState}`, read-only for Progress.

### Chatbot

- Bilingual, in the student's language. It gives a hint first and a fuller explanation only on request.
- It answers by retrieval over: the chapter's `chatbot/` knowledge, the lesson's concepts, and the student's own work, progress and mistakes read from Progress. It helps with learning and with activities.
- It is switched off while a quiz is in progress and never reveals quiz answers.
- If nothing relevant is found, it says so and does not invent an answer.
- Student work and mistakes stay on the local machine and are never sent to a third-party service. Local model or API is D8.

### Offline, internet and speed

- Everything runs offline. A lesson whose spec says `Internet: optional` falls back to its offline path; one that says `required` shows a clear message when offline.
- The engine must run on the target hardware (section 3, rule 5). The next beat's assets are loaded while the current beat plays. Training uses small models. How it is measured is in `docs/testing.md`.

### The engine never

- puts an AI answer, accuracy or other result into a script or string as fixed text;
- changes the beats or their order because of student input;
- lets a widget read player state or navigate;
- lets the stage know about lessons or language;
- lets Quiz write unlock state;
- shows a result that was not computed.

## 4. Ownership: one owner per path

| Module | Owner | Path |
|---|---|---|
| Visual Learning Engine: player, timeline, narration | Majid | `packages/player` |
| Stage and characters: rigged characters, moves, backgrounds | Majid | `packages/stage` |
| App shell: routing, layout, language runtime | Majid | `apps/desktop` |
| Quiz and Level System | Majid | `packages/quiz` |
| AI Applications and Tools Guide | Majid | `packages/tools-guide` |
| AI Training and Testing Workspace | Majid | `services/training` |
| Activity and Simulation Engine: widget host and reusable widgets | Khuzaima | `packages/widgets/sim` |
| Dataset Builder | Khuzaima | `packages/widgets/dataset-builder` |
| Progress and Guidance System (incl. bilingual chatbot) | Khuzaima | `packages/progress` |
| Access: accounts, class codes, login (deferred, Phase S) | Khuzaima | `services/access` |
| Sync: local data store and sync to the server `[PROPOSED]` (deferred, Phase S) | Khuzaima | `services/sync` |
| Teacher dashboard (deferred, Phase S) | Khuzaima | `packages/teacher` |
| Student dashboard (deferred, Phase S) | Khuzaima | `packages/student` |
| Final Project Workspace | Khuzaima | `packages/final-project` |
| Lesson scene part (`scene.json`, `strings.json`, `audio/`, `assets/`, `quiz.json`) and each chapter's `quiz/` | Majid | `content/chapters/**` |
| Lesson activity part (`widget-config/`) and each chapter's `activity/` and `chatbot/` | Khuzaima | `content/chapters/**` |
| `CHAPTER.md`, `docs/lesson-status.md`, and a lesson's `SPEC.md`, `TEST.md` | see sections 4B and 7 | `content/chapters/**` |
| Specs, proposals, acceptance tests, docs | Planner writes, the module's owner approves | `plans/`, `tests/acceptance/`, `docs/` |
| Contracts and shared constants | Both (pull request approved by both) | `contracts/` |
| Root files (workspace config, lockfile, CI, `.env.example`) | Both | repo root |

Boundary rules:
1. **Unlock state.** Quiz computes the score and emits `chapter_passed`. Progress stores unlock state, including teacher unlocks from the teacher dashboard. Quiz never writes it.
2. **Scene-to-activity handoff** (passing settings to an activity and reporting completion) belongs to the player, so Majid.
3. **Chapter 7 is joint.** It uses the Dataset Builder (Khuzaima) and the Training Workspace (Majid). Neither side merges a change that touches the Chapter 7 path until the Chapter 7 integration test passes.
4. **Lesson-specific widgets** live in the lesson's `widgets/` folder and belong to Khuzaima (the activity part). A widget that two or more lessons need is promoted to `packages/widgets/sim` by him through a spec.
5. **Database tables and migrations** live in the owning module's path. Shared tables are defined in `contracts/`.
6. To change a path you do not own, open an issue titled `change-request: <path>: <what>` for its owner. Do not edit it.

Every lesson has two parts: a scene part (Majid) and an activity part (Khuzaima). Section 4B says who does what; `docs/ownership.md` has the detail.

## 4A. Repository layout

```
.github/                CODEOWNERS (one owner per path), PR and issue templates, CI
AGENTS.md  README.md  CONTRIBUTING.md  Makefile  .env.example  .gitignore  .editorconfig
docs/  decisions/  plans/  plans/proposals/
contracts/              schemas, concept map, constants, stubs         (both)
apps/
  desktop/              the app: routing, layout, language runtime     (Majid)
packages/               one folder per module; code in src/, tests in tests/
  player/  stage/       Visual Learning Engine                         (Majid)
  quiz/                 Quiz and Level System                          (Majid)
  tools-guide/          AI Applications and Tools Guide                (Majid)
  progress/             Progress and Guidance System, chatbot          (Khuzaima)
  final-project/        Final Project Workspace                        (Khuzaima)
  widgets/sim/          Activity and Simulation Engine                 (Khuzaima)
  widgets/dataset-builder/  Dataset Builder                            (Khuzaima)
  teacher/  student/    dashboards, deferred (Phase S)                 (Khuzaima)
services/
  training/             AI Training and Testing Workspace (Python)     (Majid)
  access/  sync/        accounts and sync, deferred (Phase S)          (Khuzaima)
tools/                  repo scripts: layout check, contract checks    (both)
tests/acceptance/       written by the Planner
ops/errors/             error reports and diagnoses
content/chapters/chNN_name/                             10 chapters
    CHAPTER.md
    lessonNN_MM_name/                                   27 lessons; the folder is created when work on it starts
        SPEC.md  TEST.md  RESULT.scene.md  RESULT.activity.md   created when written or built, not before
        (status of every lesson: docs/lesson-status.md)
        scene.json  strings.json  quiz.json             scene part (Majid), created at build time
        audio/ur/  audio/en/  assets/                   scene part (Majid)
        widget-config/                                  activity part (Khuzaima): settings and its own strings.json, no code
    activity/  quiz/  chatbot/                          chapter-level material, folders appear when the first material is added
content/final-project/                                  brief, rubric, templates (not a chapter)
```

Module folders hold only a README until an approved spec names the path. Every code module follows the same inside: `README.md`, `src/` (Python: `app/`), `tests/`, and its own dependency file. Code lives only in `apps/`, `packages/` and `services/`; `content/` holds lessons, text, audio and settings, never code. The lesson standard is in `docs/architecture.md` section 6.

## 4B. Who does what, and working side by side

Chapters are not split between the members. Both work in every chapter and every lesson, each on his own modules, so nobody waits for a chapter to be handed over.

| Work in every chapter and lesson | Who |
|---|---|
| Scene: beats, narration in Urdu and English, character actions, audio, assets | Majid |
| Lesson quiz questions and the chapter quiz bank | Majid |
| Activity: the widgets and their logic (the hands-on part, x.y.4) | Khuzaima |
| Chatbot knowledge for the chapter and the chapter-level activity material | Khuzaima |
| Dataset Builder (Chapter 7 and the final project) | Khuzaima |
| Real training and prediction (Chapters 7 and later, the Training API) | Majid |
| Player, stage, characters, shell, language runtime | Majid |
| Widget host, reusable widgets, progress, chatbot engine | Khuzaima |
| Final Project Workspace | Khuzaima |
| AI Applications and Tools Guide | Majid |
| Lesson spec, the interface between the two parts, acceptance tests | Planner writes, both owners approve |

**The interface between the two parts** is written in the lesson spec before anyone builds: the widget name, its props, its result shape, and the list of outcome ids the scene reacts to (section 3A). Each part is built against a stub of the other (`contracts/stubs/`), so neither waits. A stub is for development only: a lesson built on a stub cannot be finalized.

**Working side by side**
1. Each member works only in his own paths, on his own branch (`build/L1.1-scene`, `build/L1.1-activity`). Two people never edit the same file.
2. Push your branch at least once a day, and rebase it on `main` daily.
3. Test as you go. Before every push, run the module's tests and contract validation (`make test-<module>`, `make test-contracts`). Never push a red build.
4. When one part is `built`, the other member plays it, so problems show early.
5. `contracts/` and root files change only by a pull request that both approve. Tell the other member before you open one.
6. If you need something from the other's part, use the stub or open a `change-request` (rule 6 above). Never edit it.
7. Every Friday both members run the slice (`make slice`). A broken slice is fixed before any new feature starts.

## 5. The task loop

Every unit of work (a lesson, a module feature, a fix) follows the same loop. The details are in `docs/workflow.md`.

1. **Spec** (Planner): `SPEC.md` for the task, `Status: spec-draft`.
2. **Approve** (the owner): `Status: spec-approved`.
3. **Acceptance tests** (Planner), written before the build. The Builder may not edit them.
4. **Lock** (the owner hands the task to the Builder): `Lock: builder:<owner>`, `Status: building`.
5. **Build** (Builder), on branch `build/<task-id>`. Exactly what the spec says, nothing more.
6. **Run** the exact commands in the spec. Write your result file (`RESULT.md` for a platform task, `RESULT.scene.md` or `RESULT.activity.md` for a lesson part) with real output.
7. **Push and pull request** (Builder). The Builder never merges.
8. **Manual test** (the owner, in both languages), recorded in `TEST.md`.
9. **Independent AI test** (a fresh AI session that did not build it), recorded in `TEST.md`.
10. **Finalize and lock** (the owner): `Status: finalized`, `Lock: finalized`, then merge. After this nobody edits the folder except through a change request.

Lesson statuses, in order: `planned`, `spec-draft`, `spec-approved`, `building`, `built`, `manual-tested`, `ai-tested`, `finalized`. A task can also be `blocked` (with the reason written in `docs/lesson-status.md`).

**Two parts per lesson.** A lesson has a scene part (Majid) and an activity part (Khuzaima). Each part is its own task with its own status, lock, branch (`build/L1.1-scene`, `build/L1.1-activity`) and result file, and the two parts are built at the same time. Parts go up to `built` separately. The lesson goes `manual-tested`, `ai-tested` and `finalized` only as a whole, after both parts are `built`: both owners test it and both finalize it.

## 6. Rules for Builders

**Before you start**
- Read this file, `docs/implementation-guide.md` and the task's `SPEC.md`. The spec must be `spec-approved`.
- Read your part's row in `docs/lesson-status.md`. If the `Lock` of your part is not `builder:<your member>`, stop. You do not have the task.
- Start from the latest `main`.

**While you work**
- Implement exactly what the spec says. No extra features, no refactors outside the task, no "improvements".
- Edit only the paths named in the spec. Never edit `AGENTS.md`, `contracts/`, `tests/acceptance/`, any `SPEC.md`, or any path that belongs to the other member.
- Every visible string is keyed with `en` and `ur`. No hardcoded text.
- Use only the commands listed in the spec. Do not invent commands, scripts or tools.
- Commit small and often, with messages like `L1.1: add timeline player`.

**If something is unclear, wrong, or missing**
- Stop. Write a `Question:` in your result file and ask your human owner in the chat. Do not guess, and do not work around it.
- If an acceptance test looks wrong, do not change it. Write a `Test dispute:` in your result file.

**When you finish**
- Run the commands from the spec. Paste the real, unedited output into your result file.
- Add to your result file: what you built in plain words, which files you touched, what you did not do, and 1-3 questions a strict committee might ask about it, with short answers.
- Push `build/<task-id>` and open a pull request. Do not merge it.

**When a command fails**
- Write `ops/errors/<id>.report.md` with the command, the full output, expected versus actual, files touched, and what you already tried. The Planner writes a diagnosis. After two failed fix attempts on one error, stop and escalate to the human owner.

## 7. Locks

- `docs/lesson-status.md` has a `Lock` for each lesson part (one table per member): `none | planner | builder:<member> | finalized`. Only the holder edits the paths of that part. A handoff is a commit that changes `Lock`.
- No two open tasks may name the same path.
- A lock with no commits for 48 hours is reassigned by the human owner.
- A `finalized` folder is closed. To change it, the owner opens a change request, which temporarily moves the lock back to a Builder, and the lesson goes through the test steps again.

## 8. Git

- `main` is protected. Nobody pushes to it. Every change is a pull request that the human owner of the path approves, and a red CI cannot merge.
- Branches: `plan/<id>` (Planner), `build/<id>` (Builder). One branch per task. Small pull requests, squash-merged.
- Each lesson part is pushed as its own pull request when it reaches `built`. The pull requests of a lesson are merged together at `finalized`, and each owner approves the pull request for his own part.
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

- Edits only: `plans/`, `tests/acceptance/`, `docs/`, `decisions/` (as `unconfirmed`), lesson `SPEC.md` while `Lock: planner`, and small fix patches of about 30 lines in one file when the path has `Lock: none`.
- Proposes changes to `contracts/` and `AGENTS.md` in `plans/proposals/`. Never edits them directly except in a pull request that both members approve.
- Cannot see anyone's terminal. Only committed files and pasted output are shared.
- Remembers nothing between sessions. Anything decided in a chat is written into the repo (`decisions/` or the docs) the same day, or it is lost.

## 13. Never

- Never push to `main`.
- Never edit another owner's path or a locked path.
- Never change an acceptance test to make code pass.
- Never fake an AI result, a test result or a command output.
- Never send student data or student images to a third-party service.
- Never add lesson content that is not in an approved spec.

## 14. Changing this file

Any change to `AGENTS.md` needs both members' approval on the pull request and an entry in `decisions/`.
