# LearnAI

An interactive visual AI learning platform for secondary school students (Class 9-10), in Urdu and English. BS Artificial Intelligence final year project, COMSATS University Islamabad, Wah Campus.

- Team: Muhammad Majid Ali (FA23-BAI-045), Khuzaima Ishtiaq (FA23-BAI-029)
- Supervisor: Dr. Jamal Hussain Shah

**Working with the current UI:** use branch `build/cleanup-01` while PR #18 is open. Khuzaima: read [the module and UI setup guide](docs/khuzaima-start-here.md) before starting a parallel task. It lists your folders, current integration screens and native download instructions.

## What it is

Beginners with no coding background learn AI through animated lessons and hands-on activities. Each lesson plays by itself first (characters, narration, a real example), then hands control to the student, who predicts, experiments and finishes an activity. Every AI result on screen is computed for real, not pre-recorded.

- 10 chapters, each ending with a quiz; 70% opens the next chapter.
- Each lesson: real-world example, simple explanation, technical explanation, hands-on activity.
- Students prepare a dataset, train a model from scratch, fine-tune a pre-trained model, and test it, without writing code.
- A chatbot gives a hint first and a fuller explanation when asked.
- Offline first: it must run in a school computer lab without internet.
- After chapter 10, a Final Project Workspace is the students' final exam project.

## Status

The current browser app includes Chapter 1 lessons 1.1/1.2 and Chapter 2 lessons 2.1/2.2/2.3. Their review state and missing narration/integration work are recorded in `docs/lesson-status.md` and the lesson result files. The native Windows installer is being added on `build/cleanup-01`; do not treat a browser build as an installer.

Where every lesson stands: `docs/lesson-status.md`. Open decisions: `docs/open-questions.md`.

## How the work is split

Work is split by module, not by chapter. Both members work on every chapter, each on his own modules, and push and test side by side.

| Module (from the proposal)                                                                                        | Owner    |
| ----------------------------------------------------------------------------------------------------------------- | -------- |
| Visual Learning Engine, Quiz and Level System, AI Training and Testing Workspace, AI Applications and Tools Guide | Majid    |
| Activity and Simulation Engine, Dataset Builder, Progress and Guidance System, Final Project Workspace            | Khuzaima |

Every lesson has a scene part (Majid) and an activity part (Khuzaima). They meet at an interface written in the lesson's spec. The full rules, one owner per path, are in `AGENTS.md`; the owner of each path is in `.github/CODEOWNERS`.

## Stack (proposed, to be confirmed by both members)

| Job                             | Technology                             |
| ------------------------------- | -------------------------------------- |
| Lessons, scenes, quiz, progress | TypeScript, React, Vite                |
| Offline desktop app             | Electron                               |
| Training and prediction API     | Python, FastAPI, PyTorch, scikit-learn |
| Local data                      | SQLite                                 |
| Scene, quiz and contract files  | JSON Schema, validated in CI           |

## Where to start

1. `AGENTS.md`: the project contract. Everyone reads it first.
2. `docs/project.md`: what is being built and what is still undecided.
3. `docs/ownership.md`: who builds what.
4. `docs/chapter-plan.md`: the ten chapters.
5. `docs/roadmap.md` and `docs/implementation-guide.md`: the phases and how to implement a lesson.
6. `docs/open-questions.md`: decisions that block work.

## Layout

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
content/chapters/      10 chapters; each has its lessons, activity/, quiz/, chatbot/
content/final-project/ the final exam project (brief, rubric, templates)
```

Code lives only in `apps/`, `packages/` and `services/`. `content/` holds lessons, text, audio and settings, never code. A module folder holds only a README until an approved spec names its path. A lesson folder is created when work on that lesson starts.

## Commands

Requires Node 22.12+ LTS (or a supported newer LTS) and Python 3.11 or newer. From the repository root:

```sh
npm ci
python -m pip install -e "services/training[dev]"
python tools/dev.py help
python tools/dev.py lint
python tools/dev.py typecheck
python tools/dev.py test
python tests/acceptance/P0-02/check_p0_02.py
```

`make <job>` is an optional wrapper. `python tools/dev.py test-player` runs one
module; see `tools/README.md` for all jobs. `test-contracts` prints the number of
schemas validated (currently zero). `slice` intentionally fails until Phase 1.
These are development tools and module skeletons, not a working lesson app.

## Contributing

See `CONTRIBUTING.md`. In short: work only in your own paths, branch from the latest `main`, small pull requests, never push to `main`, no secrets in the repo.

## Find the code in under a minute

Start with [the codebase map](docs/codebase-map.md). Each source file identifies its purpose and owner. See [the desktop guide](apps/desktop/README.md) for startup, routes, narration and validation.

- **Lecture content:** `content/chapters/chNN_name/lessonNN_MM_name/` (text, voice scripts, audio, settings).
- **Live visuals and controls:** `apps/desktop/src/features/chapter-NN/visual-learning/`; Lesson 1.2 has its own `lesson-01-02/` folder.
- **Quiz:** chapter `quiz/` content and feature `quiz/` rendering, reusable scoring in `packages/quiz/src/`.
- **Khuzaima modules:** `packages/widgets/`, `packages/progress/`, `packages/final-project/`, dashboards and access/sync. Cleanup does not transfer their ownership.
- **Tests:** each module `tests/`; acceptance checks in `tests/acceptance/` are unchanged.

## Current local run

```text
npm ci
python -m pip install -e "services/training[dev]"
python tools/dev.py lesson
```

Open the printed local URL. Student preview uses the class code shown by teacher setup; it is passwordless preview access, not secure authentication. English/Urdu interface is separate from narration and Roman captions. Missing recordings are reported rather than replaced without approval.
