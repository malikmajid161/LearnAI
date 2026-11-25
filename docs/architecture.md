# Architecture

Items marked `[PROPOSED]` are suggestions that need both members' approval. Unmarked text follows from the project contract (`AGENTS.md`).

## 1. Core idea: the Live Scene

A lesson is one continuous **Live Scene**. Narration, character movement and on-screen objects run on a **timeline of beats**, and the student can change inputs at run time. The scene is rendered from state, never from a recorded video: `scene = f(state, time)`.

- **Scene:** an authored timeline of beats. Owned by the player.
- **Beat:** one step of the timeline: a line of narration, a character action, a visual change, optionally a widget.
- **Stage:** the area where characters and objects are drawn.
- **Widget:** a self-contained interactive component that computes a response to student input (a sorting game, a slider, a dataset builder). A scene mounts widgets.
- **Rule:** a student's action may change what a widget computes. It never changes the timeline structure.

## 2. Modules and how they connect

```
                +-------------------- app shell (routing, layout, language) --------------------+
                |                                                                               |
  student dashboard      lesson player  <----scene file---- content/chapters/.../scene.json     |
  teacher dashboard         |   |                                                               |
        |                   |   +--- stage + characters (draws beats, moves, captions, audio)   |
        |                   +------- widgets (sim engine, dataset builder, lesson widgets)      |
        |                   |                |                                                   |
        |                   |                +--> training service (real training, predict)     |
        |                   +--> quiz --chapter_passed--> progress (stores unlocks)              |
        +-----------------------------------------> access service (accounts, classes)  |
                +-------------------------------------------------------------------------------+
```

Data flow in one line: the player reads a scene file, drives the stage, mounts widgets, publishes `lesson_context` to the chatbot, and sends progress events to Progress. Progress is the only writer of unlock state.

## 3. Contracts (to be written in `contracts/`, JSON Schema, each with `schema_version`)

Phase 1 turns these into schemas. This is the agreed shape.

**Scene file** (one per lesson):
`id`, `chapter`, `lesson`, `introduces[]`, `builds_on[]`, and `beats[]`. Each beat has `id`, `type` (example / simple / technical / activity), `narration` (string ids for `ur` and `en`, audio file names), `animation` (a scene-state spec), optional `widget {name, props}`, `reactions` (what the narration says depending on the student's outcome), and `advance` (`studentAction` or `timer`).

**Widget contract:**
- Props in: `{ lang, initialState, config }`.
- Events out: `onChange(state)`, `onComplete(result)`.
- `result = { score 0..1, attempts, details }`.
- A widget never reads player state and never navigates.

**Quiz bank** (one per chapter): questions tagged with `lesson`, `level` (topic / lesson / chapter) and `concepts[]`. Every wrong answer shows the explanation. Lesson quizzes are practice (tracked, no gate). Only the chapter quiz gates the next chapter, at `PASS_THRESHOLD`, with three scored full-quiz attempts and a fourth completion attempt after three unsuccessful attempts. Shuffle order and replace a subset of items on each attempt. The completion attempt grants minimum passing credit after all required items are completed, with its status and actual responses recorded separately. See `product-rules-update.md`.

**Progress events:** `lesson_started`, `beat_completed`, `activity_completed`, `quiz_submitted`, `chapter_passed`, `chapter_unlocked {chapter, via: sequence|teacher, scope: student|class, teacherId}`, `concept_mastered`, `final_project_started`, `final_project_submitted`. Shared constant: `PASS_THRESHOLD = 0.70`.

**Concept map** (`contracts/concepts.json`): the single list of concept ids used by `introduces`, `builds_on` and quiz `concepts`. This is how "every lesson builds on earlier concepts" becomes data and can be checked by a script.

**Lesson context for the chatbot:** `lesson_context {chapter, lesson, beat, widgetState}`, published by the player, read-only for Progress. The chatbot gives a hint first and a fuller explanation on request, and never reveals answers to a quiz in progress.

**Dataset format** (Dataset Builder writes, Training reads): one folder per class and a `manifest.json` with `schema_version, name, classes[], image_size, counts, created_at`.

**Training API:**
- `POST /train` with `{dataset_id, mode: scratch|finetune, model, settings}` returns a `job_id`.
- `GET /jobs/{id}` returns status and per-epoch loss and accuracy.
- `POST /jobs/{id}/predict` returns predictions with confidence.
- Allowed models and setting ranges are decision D2.

**Access records (on each PC, synced to the server):** teacher account, class with a class code hash, student account `{studentId, name, classId, passwordHash}`, and progress. Every record has a globally unique internal id, so records made offline on different PCs never collide. See `access-and-dashboards.md`.

Versioning: additive changes keep the version. A breaking change bumps `schema_version`, includes a short migration note and needs both members' approval. CI validates every scene file and quiz bank against its schema.

## 3a. Offline first, then sync `[PROPOSED]`, decision D24

The app works fully offline. Each PC keeps its own data in a local store. Whenever the internet is available the app syncs with the server.

- **Append-only events.** Progress is a log of events (`lesson_started`, `quiz_submitted`, ...), each with a unique id, a student id, a PC id and a time. Events are never edited or deleted, so syncing is "send the events the server does not have, receive the ones this PC does not have". A repeated send changes nothing.
- **The server merges.** For unlock state, the union of unlocks wins. For quiz results, every attempt is kept and the best counts. The unlock log is append-only.
- **Accounts clash.** Two PCs can let two students pick the same student ID while offline. Accounts have a unique internal id; the visible ID is checked for uniqueness inside the class at sync, and the later student is asked to choose another. No progress is lost.
- **Another PC.** A student's own PC works offline. To log in on a different PC, that account must first be synced from the server (internet once).
- **Version check.** Each side checks the other's `schema_version` before syncing and refuses with a clear message if they are incompatible.
- **Teacher's whole-class view** is complete only for PCs that have synced.

## 4. Stack (decision D10: chosen by Majid on 2026-11-21, Khuzaima to confirm)

| Layer | Proposal | Why |
|---|---|---|
| Frontend | TypeScript, React, Vite | Both members' Builders handle it well; strict types catch contract errors |
| Stage | SVG characters with named joints, driven by the timeline (decision D17) | Rigged characters need parts that move independently; SVG is light on an i3 with 4 GB |
| Small in-browser AI | Hand-written perceptron and k-nearest-neighbours in TypeScript, in a Web Worker | Instant, no server round trip, easy to explain at the viva |
| Real training | Python, FastAPI, PyTorch, scikit-learn | Fixed by the proposal |
| Storage | SQLite on each PC, plus a server database (D21) | Works offline; the server keeps the whole class |
| Delivery | Desktop app (Tauri or similar) with a local store and sync (decision D23) | Matches "installed in school labs" and works offline |
| Quality | ESLint, strict TypeScript, Vitest, pytest, Playwright, CI | Same commands for humans and AI |

The earlier prototype used a game engine for the stage. The plan here prefers SVG because the characters must be rigged and replaceable. The character style is chosen (see `interaction-design.md` section 4); the technology stays SVG until a one-scene test on a lab PC shows it is smooth enough (D17).

## 5. Repository layout (folders exist now; code is added only by approved specs)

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
content/chapters/       10 chapters, 27 lessons
tests/acceptance/       written by the Planner
```

## 6. Standard lesson folder

```
content/chapters/chNN_name/lessonNN_MM_name/
  SPEC.md        written by the Planner, approved by both owners (created when the spec is written)
  RESULT.scene.md     written by the Builder of the scene part (Majid)
  RESULT.activity.md  written by the Builder of the activity part (Khuzaima)
  TEST.md        manual test and independent AI test records (created when testing starts)
  scene.json     the beats
  strings.json   every visible string, with en and ur
  audio/ur/  audio/en/    narration files (ASCII names)
  assets/        art specific to this lesson
  widget-config/ settings and strings for this lesson's widgets (Khuzaima); no code, the code is in packages/widgets/
  quiz.json      the lesson's quiz questions
```

Each chapter folder also holds, next to its lesson folders: `activity/` (chapter-level activity material), `quiz/` (the chapter quiz bank, `x.Q`) and `chatbot/` (knowledge the chatbot retrieves from; `[PROPOSED]`, see its README). After Chapter 10 comes `content/final-project/` (brief, rubric, templates; it is not a chapter).

The lesson's `scene.json`, `strings.json` and `quiz.json` are not created as empty files, because an empty file would fail the schema check in CI. The Builder creates them when it builds the lesson.

String ids look like `1.1.2.n` (lesson, beat, key). Audio files: `audio/<lang>/<beat>.mp3`. File names are ASCII only.

## 7. Constraints that shape everything

- **Offline first:** everything a lesson needs ships with the app; accounts and progress are stored locally and synced when the internet is available. Lessons use the internet only where their spec says so (D22).
- **Hardware:** Intel i3, 4 GB RAM, no GPU, Windows 10. Training uses small models and few epochs. The animation must stay smooth on this machine.
- **Many students, one teacher:** each PC keeps its own students. After sync the server holds the whole class, so the teacher can see all of it. Until a PC has synced, its students are visible only on that PC. What the server does is decision D21 (`risks.md`).
- **Minors:** see product rule 7 in `AGENTS.md`.
