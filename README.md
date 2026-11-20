# LearnAI

An interactive visual AI learning platform for secondary school students (Class 9-10), in Urdu and English. BS Artificial Intelligence final year project, COMSATS University Islamabad, Wah Campus.

- Team: Muhammad Majid Ali (FA23-BAI-045), Khuzaima Ishtiaq (FA23-BAI-029)
- Supervisor: Dr. Jamal Hussain Shah

## Status

The repository was reset to a clean slate. The previous prototype is kept on the branch `archive/demo-v0` and nothing was lost. There is no lesson content and no product code yet: first the plan, the rules and the folder structure, then Lesson 1.1 as the pilot.

## Where to start

1. `AGENTS.md`: the project contract. Everyone reads it first, including the AI agents.
2. `docs/project.md`: what is being built and what is still undecided.
3. `docs/roadmap.md`: the phases and what "done" means for each.
4. `docs/open-questions.md`: decisions that block work.
5. `docs/chapter-plan.md` and `docs/implementation-guide.md`: the chapters, and how to implement them.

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

The module folders exist so every path has an owner from day one. They hold only a README. No code goes in until an approved spec names the path.
