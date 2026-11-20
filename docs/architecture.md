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

**Quiz bank** (one per chapter): questions tagged with `lesson`, `level` (topic / lesson / chapter) and `concepts[]`. Every wrong answer shows the explanation. The levels and pass rules are decision D7.

**Progress events:** `lesson_started`, `beat_completed`, `activity_completed`, `quiz_submitted`, `chapter_passed`, `chapter_unlocked {chapter, via: sequence|teacher, scope: student|class, teacherId}`, `concept_mastered`, `final_project_started`, `final_project_submitted`. Shared constant: `PASS_THRESHOLD = 0.70`.

**Concept map** (`contracts/concepts.json`): the single list of concept ids used by `introduces`, `builds_on` and quiz `concepts`. This is how "every lesson builds on earlier concepts" becomes data and can be checked by a script.

**Lesson context for the chatbot:** `lesson_context {chapter, lesson, beat, widgetState}`, published by the player, read-only for Progress. The chatbot gives a hint first and a fuller explanation on request, and never reveals answers to a quiz in progress.

**Dataset format** (Dataset Builder writes, Training reads): one folder per class and a `manifest.json` with `schema_version, name, classes[], image_size, counts, created_at`.

**Training API:**
- `POST /train` with `{dataset_id, mode: scratch|finetune, model, settings}` returns a `job_id`.
- `GET /jobs/{id}` returns status and per-epoch loss and accuracy.
- `POST /jobs/{id}/predict` returns predictions with confidence.
- Allowed models and setting ranges are decision D2.

**Access records (on the server):** teacher account, class with a class code hash, student account `{studentId, name, classId, passwordHash}`, and progress. See `access-and-dashboards.md`.

Versioning: additive changes keep the version. A breaking change bumps `schema_version`, includes a short migration note and needs both members' approval. CI validates every scene file and quiz bank against its schema.

## 4. Stack `[PROPOSED]`, decision D10

| Layer | Proposal | Why |
|---|---|---|
| Frontend | TypeScript, React, Vite | Both members' Builders handle it well; strict types catch contract errors |
| Stage | SVG characters with named joints, driven by the timeline (decision D17) | Rigged characters need parts that move independently; SVG is light on an i3 with 4 GB |
| Small in-browser AI | Hand-written perceptron and k-nearest-neighbours in TypeScript, in a Web Worker | Instant, no server round trip, easy to explain at the viva |
| Real training | Python, FastAPI, PyTorch, scikit-learn | Fixed by the proposal |
| Storage | A server database; SQLite for development (D21) | Accounts, progress and results live on the server |
| Delivery | Web app served from the server, with an optional desktop shell around the same code (decision D23) | One codebase, one place to update |
| Quality | ESLint, strict TypeScript, Vitest, pytest, Playwright, CI | Same commands for humans and AI |

The earlier prototype used a game engine for the stage. The plan here prefers SVG because the characters must be rigged and replaceable. This is a recommendation, not a fact; D17 settles it after a small test.

## 5. Repository layout (created by approved specs, not all at once)

```
AGENTS.md
docs/  decisions/  plans/
contracts/              schemas, concept map, constants, stubs   (both)
apps/player             timeline player                           (Majid)
apps/stage              characters, backgrounds, moves            (Majid)
apps/shell              routing, layout, language runtime         (Majid)
apps/quiz               quiz and levels                           (Majid)
apps/tools-guide        AI tools guide                            (Majid)
apps/progress           progress, unlocks, chatbot                (Khuzaima)
apps/teacher            teacher dashboard                         (Khuzaima)
apps/student            student dashboard                         (Khuzaima)
apps/final-project      final project workspace                   (Khuzaima)
widgets/sim             widget host and reusable widgets          (Khuzaima)
widgets/dataset-builder dataset builder                           (Khuzaima)
services/training       training and prediction API               (Majid)
services/access         accounts, class codes, login              (Khuzaima)
content/chapters/       10 chapters, 27 lessons
tests/acceptance/       written by the Planner
```

## 6. Standard lesson folder

```
content/chapters/chNN_name/lessonNN_MM_name/
  STATUS.md      status, lock, owner, log
  SPEC.md        written by the Planner, approved by the owner
  RESULT.md      written by the Builder
  TEST.md        manual test and independent AI test records
  scene.json     the beats
  strings.json   every visible string, with en and ur
  audio/ur/  audio/en/    narration files (ASCII names)
  assets/        art specific to this lesson
  widgets/       widgets used only by this lesson
  quiz.json      the lesson's quiz questions
```

String ids look like `1.1.2.n` (lesson, beat, key). Audio files: `audio/<lang>/<beat>.mp3`. File names are ASCII only.

## 7. Constraints that shape everything

- **Server and internet:** the app needs the server. Lessons use the internet only where their spec says so (D22) and show a clear message if the link is down.
- **Hardware:** Intel i3, 4 GB RAM, no GPU, Windows 10. Training uses small models and few epochs. The animation must stay smooth on this machine.
- **Many students, one teacher:** all data is on one server, so the teacher dashboard sees the whole class. What runs on the server, and where, is decision D21 (`risks.md`).
- **Minors:** see product rule 7 in `AGENTS.md`.
