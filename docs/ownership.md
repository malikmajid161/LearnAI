# Current shared ownership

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

# Ownership and work split

Status `[PROPOSED]`. It needs both members' approval (decision D5, D19). The module table in `AGENTS.md` section 4 is the authority for paths. This file explains the split and assigns the lessons.

## Principles

1. **One owner per path.** Two people never edit the same folder.
2. **Each member has a Builder.** A Builder works only for its own member, only inside that member's paths and locked tasks.
3. **The hard engine work is spread.** Majid has the player, stage, training and quiz. Khuzaima has the widget engine, dataset builder, progress, access and both dashboards.
4. **Every chapter involves both members.** Chapters are not split between them. Each lesson has a scene part (Majid) and an activity part (Khuzaima), built at the same time in separate paths.

## The eight modules of the submitted proposal

The split follows the proposal's eight modules, four each. Rows marked `[PROPOSED]` are not stated in what the Planner has seen and must be checked against the proposal text by both members before approval.

| # | Proposal module | Owner |
|---|---|---|
| i | Visual Learning Engine | Majid `[PROPOSED]` |
| ii | Activity and Simulation Engine | Khuzaima |
| iii | Dataset Builder | Khuzaima |
| iv | AI Training and Testing Workspace | Majid `[PROPOSED]` |
| v | AI Applications and Tools Guide | Majid |
| vi | Quiz and Level System | Majid |
| vii | Progress and Guidance System (with the bilingual chatbot) | Khuzaima `[PROPOSED]` |
| viii | Final Project Workspace | Khuzaima `[PROPOSED]` |

Everything below this table (stage, shell, access, sync, dashboards) is added support work, not a proposal module.

## Module split

| Majid | Khuzaima |
|---|---|
| Visual Learning Engine (player, timeline, narration) | Activity and Simulation Engine (widget host, reusable widgets) |
| Stage and characters (rigged characters, moves) | Dataset Builder |
| App shell (routing, layout, language runtime, RTL) | Progress and Guidance System (progress, unlocks, bilingual chatbot) |
| Quiz and Level System | Access (accounts, class codes, login) |
| AI Applications and Tools Guide | Teacher dashboard |
| AI Training and Testing Workspace | Student dashboard |
| | Final Project Workspace |

Khuzaima also owns Sync (the local data store and sync to the server, `services/sync`), added because the app is offline-first with a server. Khuzaima has more modules but several are small once the contracts exist (the dashboards and access service are mostly forms and tables). Majid's modules include the two hardest pieces: the timeline player with rigged characters, and real training. If this feels unbalanced after Phase 1, the parts of each lesson are the lever that rebalances it.

## Every chapter, both members `[PROPOSED]`

Set by Majid on 2026-11-21: chapters are the same for both members. In every chapter and lesson both work, each on the modules he owns. The one-page version is `AGENTS.md` section 4B.

| Part of a lesson | Owner | What it is | Paths |
|---|---|---|---|
| Scene | Majid | The live scene: beats, narration (example, simple, technical), characters and their actions, audio, the lesson's quiz questions | `scene.json`, `strings.json`, `audio/`, `assets/`, `quiz.json` |
| Activity | Khuzaima | The hands-on activity (x.y.4) and its widgets | `widget-config/` (settings, own `strings.json`); code in `packages/widgets/` |

| Chapter-level folder | Owner | What it is |
|---|---|---|
| `quiz/` | Majid | The chapter quiz bank (`x.Q`) |
| `activity/` | Khuzaima | Chapter-level activity material |
| `chatbot/` | Khuzaima | Knowledge the chatbot retrieves from |

Chapter 7 chains Khuzaima's Dataset Builder to Majid's Training Workspace, so the Chapter 7 integration test must pass before either side merges (boundary ruling 3).

## How the two parts fit together

- **The interface** is written in the lesson spec before anything is built: widget name, props, result shape, and the outcome ids the scene reacts to. Both owners approve it.
- **Both parts are built at the same time.** Each Builder works against a stub of the other part (`contracts/stubs/`). A stub is for development only; a lesson built on a stub cannot be finalized.
- **Each part has its own** status and lock row in `docs/lesson-status.md`, its own branch (`build/L1.1-scene`, `build/L1.1-activity`), its own result file and its own pull request. The two pull requests are merged together when the lesson is `finalized`.
- **Testing is joint.** When both parts are `built`, both owners play the whole lesson in Urdu and English, and then a fresh AI session tests it. Both finalize.
- **Strings.** Scene strings are in `strings.json` (ids like `1.1.2.n`). Widget strings are in `widget-config/strings.json` (ids like `1.1.4.w.<key>`). Both have `en` and `ur`.

## Who builds what, in practice

- **A reusable widget** (needed by two or more lessons) is promoted to `packages/widgets/sim` by Khuzaima through a spec. A widget used by one lesson stays in that lesson's `widgets/` folder.
- **A player or stage change** that the activity part needs is a `change-request` to Majid. **A widget change** that the scene part needs is a `change-request` to Khuzaima.
- **Quiz questions** for a lesson are written in `quiz.json` by Majid's Builder. The Quiz module (Majid) renders and scores them.
- **Progress, access, dashboards and the chatbot engine** are only touched by Khuzaima's Builder. **Training** is only touched by Majid's Builder.

## Change requests

To change a path you do not own: open an issue titled `change-request: <path>: <what and why>`, assigned to the owner. The owner decides, and either does it (through a spec) or says no. Nobody edits across the line "just this once".

## The Planner

Majid is the team lead and does the initial planning. The Planner is one shared role: both members use it, each in their own session, under the same rules in `AGENTS.md`. Each spec needs approval from the owner of the path it touches, so Khuzaima approves the specs for his paths. Implementation is done separately by each member with their own Builder. A Planner session remembers nothing from earlier sessions, so the repo is the shared memory.

## Boundary rulings (from the contract)

1. Quiz computes the score and emits `chapter_passed`. Progress stores unlock state, including teacher unlocks. Quiz never writes it.
2. Scene-to-activity handoff belongs to the player.
3. Chapter 7 changes wait for the Chapter 7 integration test.
4. Lesson-specific widgets and promoted widgets both belong to Khuzaima.
5. Database tables and migrations live in the owning module's path. Shared tables are in `contracts/`.
