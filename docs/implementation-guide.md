# Implementation guide (for Builders)

The playbook for turning an approved spec into working code. It does not replace `AGENTS.md` or the spec. If this guide and a spec disagree, the spec wins for that task. Items marked `[PROPOSED]` are conventions awaiting both members' approval (decision D10).

## 1. Read order before every task

1. `AGENTS.md` (rules, ownership, locks).
2. The task's `SPEC.md` and its row in `docs/lesson-status.md` (status must be `spec-approved`, lock must be yours).
3. The acceptance tests the Planner committed for this task.
4. `docs/chapter-plan.md` (only for the chapter you are building).
5. This guide.

If anything is unclear, stop and ask your human owner. Do not guess.

## 2. Order of implementation

Nothing is built before its spec exists. The first tasks, in order (full list in `plans/README.md`):

| Order | Task | Result |
|---|---|---|
| 1 | P0-01, P0-02 | Contract approved, `main` protected, workspace, CI and `make` commands exist |
| 2 | P1-contracts-01 | JSON Schemas for scene, widget, quiz bank, progress events, strings, concept map, constants, with stubs |
| 3 | P1-shell-01 | App shell with routing, language runtime and right-to-left layout |
| 4 | P1-stage-01 | Stage with two rigged characters and the eight moves |
| 5 | P1-player-01 | Beat timeline player: captions, controls, pause, back, speed, language switch |
| 6 | P1-widgets-01 | Widget host and the widgets Lesson 1.1 needs |
| 7 | P1-quiz-01, P1-progress-01 | Quiz with the 70% gate and a local progress stub |
| 8 | L1.1 | Lesson 1.1, the pilot, built on everything above |

Accounts, the two dashboards, sync and the server are deferred (Phase S, `roadmap.md`). Do not build them, and do not design around them, except that Progress stays behind one interface so they can be added later.

## 3. Conventions `[PROPOSED]`

- **Language:** TypeScript in strict mode for apps and widgets; Python 3.11 for services. Code, comments, file names and commit messages in English.
- **Files:** `kebab-case` file and folder names; `PascalCase` React components; ASCII names only.
- **One package per module,** each with its own dependency file, so each owner has their own lockfile.
- **No hardcoded text.** Every visible string comes from a keyed id (section 5).
- **No new dependency** without the spec naming it.
- **Commands:** use only the commands the spec lists. `make test-<module>`, `make test-contracts`, `make lint` will exist after P0-02. Do not invent others.
- **Secrets:** never in the repo. Use `.env`; keep `.env.example` current.
- **Seeds:** demos use a fixed seed so a result is reproducible.
- **Small files and small functions.** A module that grows into one very large file is split by responsibility (the earlier prototype failed this way).

## 4. How to implement a lesson

A lesson is mostly data plus a few widgets. For lesson `x.y`, in this order:

1. **Strings first.** Create `strings.json`. Every id has `en` and `ur`.
2. **Scene file.** Create `scene.json` from the beat table in the spec. One entry per beat, matching the contract in `architecture.md`.
3. **Assets.** Add only what the spec lists: backgrounds, props, audio. Audio file names: `audio/<lang>/<beat>.mp3`.
4. **Widgets.** Use an existing widget with the spec's `config`. A widget that only this lesson needs is still written in `packages/widgets/sim/` like any other widget; its settings go in the lesson's `widget-config/` folder. Never copy a reusable widget into a lesson.
5. **Real computation.** Wire each result to the model or function the spec names (section 7).
6. **Quiz.** Create `quiz.json` from the spec's questions. Every wrong answer has an explanation.
7. **Validate.** Run the contract validation command. Fix every error.
8. **Tests.** Make the acceptance tests pass. Add your own unit tests inside your path.
9. **Run it.** Play the lesson start to finish in both languages. Fix what you see.
10. **Report.** Fill your result file (`RESULT.scene.md` or `RESULT.activity.md`, template in `docs/templates/lesson-result.md`) with real output, then push and open the pull request.

### Shape of the data (illustrative, from the contracts)

```
strings.json        { "<lesson>.<beat>.<key>": { "en": "...", "ur": "..." } }
scene.json          { schema_version, id, chapter, lesson, introduces[], builds_on[],
                      beats[ { id, type, narration{ur,en,audio}, animation,
                               widget{name,props}, reactions{}, advance{} } ] }
quiz.json           { schema_version, chapter, questions[ { id, lesson, type, level,
                      concepts[], stem, options[], correctOptionId, explanation } ] }
```

Field names come from the contracts. The values are always the spec's, never yours.

## 5. Strings and language

- String ids look like `<lesson>.<beat>.<key>`, for example `1.1.2.n` for narration of beat 2.
- Urdu is right-to-left. Captions, panels and controls mirror; the stage and graphs do not.
- The Urdu font is bundled with the app. Do not load fonts from the internet.
- Never write a placeholder like "TODO" or machine-translated Urdu into a final file. If Urdu text is missing, stop and ask; the owner supplies or approves it (D11).

## 6. How to implement a widget

1. Props in: `{ lang, initialState, config }`. Events out: `onChange(state)`, `onComplete(result)`.
2. `result = { score 0..1, attempts, details }`.
3. The widget **computes** its response to the student's input. It does not read player state and does not navigate.
4. It works in both languages, with mouse and keyboard.
5. It handles the wrong-input case with a clear message and a retry, not a crash.
6. Tests: the result shape validates; a changed input gives a different, correct result; both languages render.

## 7. Real computation (rule 1 in `AGENTS.md`)

- Scripted: what the characters do and say. Computed: every prediction, training step, accuracy, loss and error.
- Autopilot and student call the same function.
- Every model has a test that compares its output with a reference (scikit-learn or PyTorch) on the same data within a stated tolerance.
- Never hardcode a result to make an animation look right. If the model gets it wrong, the lesson shows it getting it wrong; that is part of the teaching.

## 8. Tests

- Acceptance tests live in `tests/acceptance/` and belong to the Planner. Never edit them. If one looks wrong, write a `Test dispute` in your result file.
- Unit tests live next to the code, inside your path.
- A task is done only when the new acceptance tests pass, the module's full suite passes and contract validation passes.
- Never write that something passed unless it ran. Paste the real output.

## 9. Git and pull request checklist

- Branch `build/<task-id>` from the latest `main`.
- Small commits starting with the task id: `L1.1: add scene file`.
- Push when the task is `built`. Open a pull request with the spec link and your result file's summary. Do not merge.
- The pull request has: what changed, commands run with real output, anything not done, and the 1-3 committee questions with answers.
- Never push to `main`. Never edit another owner's path or a locked path.

## 10. Stop and ask when

- The spec is unclear, wrong or missing a decision.
- An acceptance test looks wrong.
- You need a file outside your path, a new dependency or a new command.
- A command fails twice (write `ops/errors/<id>.report.md` and stop).
- Anything would send student data outside the machine.
- You are about to add content the spec does not contain.
