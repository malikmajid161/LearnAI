# Ownership and work split

Status `[PROPOSED]`. It needs both members' approval (decision D5, D19). The module table in `AGENTS.md` section 4 is the authority for paths. This file explains the split and assigns the lessons.

## Principles

1. **One owner per path.** Two people never edit the same folder.
2. **Each member has a Builder.** A Builder works only for its own member, only inside that member's paths and locked tasks.
3. **The hard engine work is spread.** Majid has the player, stage, training and quiz. Khuzaima has the widget engine, dataset builder, progress, access and both dashboards.
4. **Lessons are split so the two members can build in parallel** after the pilot, without touching each other's folders.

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

Khuzaima also owns Sync (the local data store and sync to the server, `services/sync`), added because the app is offline-first with a server. Khuzaima has more modules but several are small once the contracts exist (the dashboards and access service are mostly forms and tables). Majid's modules include the two hardest pieces: the timeline player with rigged characters, and real training. If this feels unbalanced after Phase 1, the lesson split below is the lever that rebalances it.

## Lesson split `[PROPOSED]`

Counts: Majid 14 lessons, Khuzaima 13.

| Chapter | Lessons | Owner |
|---|---|---|
| 1 What is AI? | 1.1, 1.2 | Majid (1.1 is the pilot) |
| 2 Data | 2.1, 2.2, 2.3 | Khuzaima |
| 3 How machines learn | 3.1, 3.2, 3.3 | Majid |
| 4 Training and evaluating | 4.1, 4.2, 4.3 | Khuzaima |
| 5 Neural networks | 5.1, 5.2 | Majid |
| 6 How computers see | 6.1, 6.2 | Majid |
| 7 Build an image classifier | 7.1, 7.4 | Khuzaima (Dataset Builder side) |
| 7 Build an image classifier | 7.2, 7.3 | Majid (Training side) |
| 8 Language AI | 8.1, 8.2 | Khuzaima |
| 9 Generative AI | 9.1, 9.2, 9.3 | Majid |
| 10 Responsible AI | 10.1, 10.2, 10.3 | Khuzaima |

Why this split:
- Chapters 2, 4 and 10 are about data, evaluation and ethics. They sit close to the Dataset Builder, simulations and progress, which Khuzaima owns.
- Chapters 3, 5, 6 and 9 are about models and how they work. They sit close to the training service and the player, which Majid owns.
- Chapter 7 is joint because it chains the Dataset Builder to the Training Workspace.
- While both members build in parallel, chapters go in order: Majid's Chapter 1 and Khuzaima's Chapter 2 run at the same time, then Chapters 3 and 4, and so on.

The `Owner` field in each lesson's `STATUS.md` must match this table. If the table changes, update both in one pull request.

## Who builds what, in practice

- **A lesson's folder** (`scene.json`, strings, audio, assets, quiz, lesson-only widgets) is built by the lesson owner's Builder.
- **A reusable widget** (needed by two or more lessons, for example a drag-to-sort board) is built by Khuzaima's Builder in `widgets/sim`, from a spec. If Majid's lesson needs a widget that does not exist, he opens a `change-request` for it. The widget catalogue is planned in Phase 1 so lessons are not blocked later.
- **A player or stage change** needed by one of Khuzaima's lessons is a `change-request` to Majid.
- **Quiz questions** for a lesson are written in the lesson folder (`quiz.json`) by the lesson owner. The Quiz module (Majid) renders and scores them.
- **Progress, access, dashboards** are only touched by Khuzaima's Builder.

## Change requests

To change a path you do not own: open an issue titled `change-request: <path>: <what and why>`, assigned to the owner. The owner decides, and either does it (through a spec) or says no. Nobody edits across the line "just this once".

## The Planner

Majid is the team lead and does the initial planning. The Planner is one shared role: both members use it, each in their own session, under the same rules in `AGENTS.md`. Each spec needs approval from the owner of the path it touches, so Khuzaima approves the specs for his paths. Implementation is done separately by each member with their own Builder. A Planner session remembers nothing from earlier sessions, so the repo is the shared memory.

## Boundary rulings (from the contract)

1. Quiz computes the score and emits `chapter_passed`. Progress stores unlock state, including teacher unlocks. Quiz never writes it.
2. Scene-to-activity handoff belongs to the player.
3. Chapter 7 changes wait for the Chapter 7 integration test.
4. Lesson-specific widgets belong to the lesson owner; promoted widgets belong to Khuzaima.
5. Database tables and migrations live in the owning module's path. Shared tables are in `contracts/`.
