# LearnAI: Project Contract (AGENTS.md)

Version 0.5 (draft). Readers: Majid, Khuzaima, and the two helper roles (Planner, Builder). Read this whole file before touching any code.

Tags used below:
- `[PROPOSED]` a suggestion that needs both members' sign-off before it counts.
- `[DECISION NEEDED]` blocks work until decided (see section 12).
- Untagged text is already fixed by the submitted proposal or by the team.

---

## 1. Project

- **Title:** LearnAI: An Interactive Visual AI Learning Platform for Secondary School Students
- **Supervisor:** Dr. Jamal Hussain Shah
- **Team:** Muhammad Majid Ali (CIIT/FA23-BAI-045/WAH), Khuzaima Ishtiaq (CIIT/FA23-BAI-029/WAH)
- **Audience:** Grade 9-10 students, beginners, no coding. Languages: Urdu and English.
- **Fixed by the proposal:** 10 chapters; each chapter ends with a quiz; 70% minimum score to unlock; real training in two modes (from scratch, fine-tune); PyTorch and scikit-learn; bilingual chatbot (hint first, fuller explanation later); Final Project Workspace (the students' final exam project, done after chapter 10).
- **Draft, not fixed:** the split into 26 lessons (section 2).
- **Lesson parts:** `x.y.1` real-world example, `x.y.2` simple explanation, `x.y.3` technical explanation, `x.y.4` hands-on activity. Chapter quiz: `x.Q`.
- **Users are minors.** Privacy rules in section 8 are not optional.
- **Access is by codes only,** set and changeable by the teacher (section 5.10). No email, no passwords, no other roles. Students progress strictly in sequence and cannot unlock chapters themselves. A teacher sees all results of their class and can unlock any chapter for a student or the whole class.
- **Not in the submitted proposal (scope additions, tell the supervisor):** code-based access for teachers and students, teacher results dashboard, teacher unlock, and Medium/High/Final quiz levels.
- **Concepts are connected:** learning is sequential and every lesson builds on earlier concepts. The links are stored as data (concept map, section 5.1 and 5.3), not only implied in narration.

## 2. Course index (chapter names confirmed; lesson split is a draft)

| Ch | Chapter | Lessons |
|---|---|---|
| 1 | What is AI? | 1.1 AI around us; 1.2 AI versus ordinary software |
| 2 | Data: the fuel of AI | 2.1 Types of data; 2.2 Labels and datasets; 2.3 Data quality and bias |
| 3 | How machines learn | 3.1 Learning from examples; 3.2 Training versus testing data |
| 4 | Training and evaluating models | 4.1 Measuring accuracy; 4.2 Reading errors; 4.3 Overfitting and underfitting |
| 5 | Neural networks | 5.1 Neurons, layers and weights; 5.2 How a network learns |
| 6 | How computers see | 6.1 Images as numbers; 6.2 What a model "sees" |
| 7 | Build an image classifier | 7.1 Prepare your dataset; 7.2 Train from scratch; 7.3 Fine-tune a pre-trained model; 7.4 Test and improve |
| 8 | Language AI and chatbots | 8.1 How text models work; 8.2 How a chatbot responds |
| 9 | Generative AI and prompt engineering | 9.1 How generative AI works; 9.2 Prompt engineering; 9.3 Text and image generation |
| 10 | Responsible AI | 10.1 Bias and fairness; 10.2 Privacy and safety; 10.3 Misinformation and fake media |

The Final Project Workspace is the students' **final exam project**, done after chapter 10. It is not a chapter: it has no lessons and no chapter quiz. Students build a mini AI project using dataset preparation, training or fine-tuning, testing and improvement. It is the assessed capstone of the course.

## 3. Core idea: the Live Scene

A lesson is one continuous **Live Scene**: animation and narration run on a timeline of beats, and the student can change inputs at runtime. The scene is state-driven, never a pre-rendered video: `scene = f(state)`.

- **Scene:** authored timeline, rendered from state. Owned by the player.
- **Widget:** self-contained interactive component that computes a response to student input. A scene mounts widgets.
- A student's action may change what a widget computes. It never changes the timeline structure.

## 4. Ownership (one owner per path)

| Module | Owner | Path |
|---|---|---|
| Visual Learning Engine (player, timeline, narration) | Majid | `/apps/player`, `/content/lessons` |
| Quiz & Level System | Majid | `/apps/quiz`, `/content/quizzes` |
| AI Training & Testing Workspace | Majid | `/services/training` |
| AI Applications & Tools Guide | Majid | `/apps/tools-guide` |
| App shell (routing, layout, language runtime) `[PROPOSED]` | Majid | `/apps/shell` |
| Dataset Builder | Khuzaima | `/widgets/dataset-builder` |
| Activity & Simulation Engine | Khuzaima | `/widgets/sim` |
| Progress & Guidance System (incl. chatbot) | Khuzaima | `/apps/progress` |
| Final Project Workspace | Khuzaima | `/apps/final-project` |
| Access codes and class roster (teacher code, student codes) `[PROPOSED]` | Khuzaima | `/services/auth` |
| Teacher dashboard (results, class view, chapter unlock) `[PROPOSED]` | Khuzaima | `/apps/teacher` |
| Task specs and error diagnoses | Planner (writer), module owner approves | `/plans/*.spec.md`, `/ops/errors/*.diagnosis.md` |
| Task results and error reports | Builder (writer) | `/plans/*.result.md`, `/ops/errors/*.report.md` |
| Acceptance tests | Planner (Builder may not edit) | `/tests/acceptance` |
| Docs and decisions | Planner drafts, humans confirm | `/docs`, `/decisions` |
| Contracts and shared constants | Both | `/contracts` |
| Root files (workspace config, lockfile, CI, `.env.example`) | Both | repo root |

Boundary rulings `[PROPOSED]`:
1. **Scene-to-activity handoff** (moving from `x.y.3` to `x.y.4`, passing settings, reporting completion) belongs to the player, so Majid.
2. **Unlock state:** Quiz computes the score and emits `chapter_passed`. Progress stores unlock state, including teacher unlocks sent from the teacher dashboard. Quiz never writes it.
3. **Chapter 7 is joint** in this sense: it uses the Dataset Builder (Khuzaima) and the Training Workspace (Majid), so neither side merges a change touching the chapter 7 path until the chapter 7 integration test passes.
4. **Lesson content** (scripts, strings, audio) for all lessons lives in Majid's path. Widgets stay in Khuzaima's.
5. **Per-module database tables and migrations** live in the owning module's path. Shared tables are defined in `/contracts`.

## 5. Contracts (in `/contracts`, JSON Schema, with `schema_version`)

### 5.1 Scene file (one per lesson)
```
{
  "schema_version": 1,
  "id": "1.1", "chapter": 1, "lesson": 1,
  "introduces": ["<concept-id>"], "builds_on": ["<concept-id>"],
  "beats": [
    {
      "id": "1.1.1", "type": "example|simple|technical|activity",
      "narration": { "ur": "<string-id>", "en": "<string-id>",
                     "audio": { "ur": "<file>", "en": "<file>" } },
      "animation": "<scene-state-spec>",
      "widget": { "name": "<widget-name>", "props": {} },
      "reactions": { "<outcomeId>": { "ur": "<string-id>", "en": "<string-id>" } },
      "advance": { "on": "studentAction|timer", "ms": 0 }
    }
  ]
}
```

### 5.2 Widget contract
- Props in: `{ lang: "ur"|"en", initialState, config }`
- Events out: `onChange(state)`, `onComplete(result)`
- `result = { score: 0..1, attempts: number, details: object }`
- A widget never reads player state directly and never navigates.

### 5.3 Quiz bank (one per chapter)
```
{ "schema_version": 1, "chapter": 1,
  "questions": [ { "id": "1.Q.3", "lesson": "1.1", "type": "mcq", "level": "medium|high|final", "concepts": ["<concept-id>"],
     "stem": "<string-id>", "options": [ { "id": "a", "text": "<string-id>" } ],
     "correctOptionId": "a", "explanation": "<string-id>" } ] }
```
Every wrong answer shows the explanation (proposal requirement). Levels are tags on questions: a level is a filter and a count over one bank per chapter, not a separate quiz. The order of levels and the pass rule per level are open (D7). A concept map file in `/contracts/concepts.json` lists every `<concept-id>` and is the single source for `introduces`, `builds_on` and `concepts`.

### 5.4 Progress events
`lesson_started`, `beat_completed`, `activity_completed`, `quiz_submitted {chapter, score, attempts}`, `chapter_passed {chapter}`, `chapter_unlocked {chapter, via: "sequence"|"teacher", scope: "student"|"class", teacherId}`, `concept_mastered {concept}`, `final_project_started`, `final_project_submitted {result}`.
Shared constant: `PASS_THRESHOLD = 0.70` in `/contracts/constants`.
Gating `[PROPOSED]`:
- A student unlocks the **next chapter** on `chapter_passed`. Chapter 1 is always open. Students have no other way to unlock.
- Only a teacher can unlock any chapter, for one student or a whole class. Every teacher unlock is logged with teacher, time and scope.
- Progress is the only writer of unlock state and stores the set of unlocked chapters, not a single "current chapter".
- The proposal text says "next lesson"; this contract uses chapter-level gating (see D7).

### 5.5 Lesson context for the chatbot
The player publishes `lesson_context {chapter, lesson, beat, widgetState}` (read-only for Progress). The chatbot gives a hint first and a fuller explanation on request. `[PROPOSED]` It never reveals answers of the quiz currently in progress.

### 5.6 Dataset format (Dataset Builder writes, Training Workspace reads)
One folder per class, plus `manifest.json`: `{ schema_version, name, classes[], image_size, counts, created_at }`.

### 5.7 Training API (Training Workspace)
- `POST /train` with `{ dataset_id, mode: "scratch"|"finetune", model, settings }` returns `job_id`.
- `GET /jobs/{id}` returns status and per-epoch metrics (loss, accuracy).
- `POST /jobs/{id}/predict` returns predictions with confidence.
- `[DECISION NEEDED]` D2: allowed models and settings ranges.

### 5.8 Language, ids and files
- Every user-visible string is a keyed id with both `ur` and `en`. No hardcoded text. Right-to-left layout must work.
- String ids: `<beat id>.<key>`, for example `1.1.2.n` for narration. Audio files: `content/lessons/<lesson>/<beat>.<lang>.mp3`. ASCII names only.

### 5.9 Versioning
Additive changes keep the version. Any breaking change bumps `schema_version`, includes a short migration note, and needs both approvals. CI validates every scene file and quiz bank against its schema.

### 5.10 Access codes `[PROPOSED]`
- Two code types only: the **teacher code** opens the teacher dashboard, and a **student code** (one per registered student) opens that student's progress.
- The teacher sets or regenerates any code at any time. The old code stops working immediately.
- Progress belongs to the student record, never to the code, so changing a code loses nothing. Record: `{ studentId, name, classId, codeHash }`.
- Codes are at least 6 characters and unique. They are stored hashed, and failed attempts are rate-limited.
- The teacher code is created on the first launch of an install.

## 6. Stack `[PROPOSED]` (confirm as D10)

- Frontend: TypeScript and React. Scenes rendered from state (SVG), with a state machine for beats.
- Backend and training: Python, FastAPI, PyTorch, scikit-learn.
- Contracts: JSON Schema. Storage: SQLite for development and lab use.
- A workspace layout with one package per module so each owner has their own dependency file.

## 7. Vertical slice (the first thing built)

Slice 1 is done when all of this works end to end, with stubs where the other side is not ready:
1. Lesson 1.1 plays as a Live Scene with one widget from Khuzaima, in Urdu and English.
2. Quiz 1.Q can be passed at 70%, which emits `chapter_passed`.
3. Progress unlocks chapter 2. A teacher code on a test class opens the dashboard, shows that student's result, and unlocks a chapter.
4. One dataset goes through Dataset Builder, Training API (`scratch` mode), and `predict`.
The slice is re-run every Friday. A broken slice is fixed before any new feature starts.

## 8. Rules that prevent conflict

1. **One owner per path.** Never edit another owner's path. Request the change through an issue.
2. **`/contracts` and root files change only through a PR approved by both.**
3. **Git:** `main` is protected. Branches are `feature/<module>-<topic>`. Small PRs, squash-merged. Rebase only your own branch, daily.
4. **Stubs:** the provider of an interface writes its stub in `/contracts/stubs/<provider>/`. Provider-owned, but it must pass the schema, so nobody waits on anyone.
5. **Decisions** go in `/decisions/`, one file per decision (`YYYY-MM-DD-slug.md`) with date, decision and who agreed, so two entries never collide.
6. **Definition of done for a module:** contract tests pass, Urdu and English are complete, no hardcoded text, demo path works inside the slice.
7. **Secrets:** never commit keys. Use `.env`; keep `.env.example` current. API keys stay server-side.
8. **Student data and access** `[PROPOSED]`: the teacher registers students into a class; no email addresses are collected. A teacher sees only their own class, a student sees only their own data. Codes are stored hashed (section 5.10). Images uploaded in the Dataset Builder stay on the local machine or school server and are never sent to a third-party API.
9. **Offline first:** assume school labs may have no internet. Anything that needs the internet must degrade gracefully, and narration audio and pre-trained weights ship with the app.

## 9. Working with helper roles (Planner and Builder) `[PROPOSED]`

Principle: **every file has exactly one writer, and every task has exactly one lock holder.** Most conflicts disappear when those two things are true.

### 9.1 Lanes

| | Planner | Builder |
|---|---|---|
| Role | Plans, architecture, task specs, acceptance tests, bilingual lesson scripts and quiz text, code review, error diagnosis and fix plans | Implementation, running commands and tests, reporting results |
| May edit directly | `/plans/*.spec.md`, `/plans/proposals/`, `/tests/acceptance`, `/docs`, `/content` (when not locked), `/ops/errors/*.diagnosis.md`, and small fix patches under 9.6 | Code and unit tests inside the path named in its locked task, `/plans/*.result.md`, `/ops/errors/*.report.md` |
| Never edits | `AGENTS.md`, `/contracts` (proposes via `/plans/proposals/`), any path locked by Builder | `AGENTS.md`, `/contracts`, `/tests/acceptance`, `/plans/*.spec.md`, any path it was not assigned |
| Branches | `planner/<task-id>` | `builder/<task-id>` |

Neither role pushes to `main`. Every merge to `main` is a pull request approved by the human owner of that module.

### 9.2 One writer per file

| File | Writer |
|---|---|
| `plans/<id>.spec.md` | Planner |
| `plans/<id>.result.md` | Builder |
| `ops/errors/<id>.report.md` | Builder |
| `ops/errors/<id>.diagnosis.md` | Planner |
| `tests/acceptance/**` | Planner |
| `decisions/<date>-<slug>.md` | whoever decided; helper entries start as `unconfirmed` |

### 9.3 Task lifecycle (`Status:` in the spec header)

`draft` (Planner) then `approved` (the module's human owner) then `in-progress` (Builder takes the lock) then `review` (Builder opens the PR) then `done` (human merges).
- A spec states: goal, owner, path, contracts used, steps, acceptance tests, the exact commands to run, and what is out of scope.
- Builder works only from an `approved` spec. If the spec is unclear or wrong, Builder stops and writes a `spec-question` in its result file. It does not guess.

### 9.4 Locks

- The spec header has `Lock: none|planner|builder`. Only the holder edits that path. A handoff is a commit that changes `Lock`.
- No two open tasks may name the same path.
- Start every task from the latest `main`. A lock with no commits for 48 hours is reassigned by the human owner.

### 9.5 Tests

- Planner writes the acceptance tests **before** Builder implements. Builder must not edit them, so tests cannot be bent to fit the code. If a test looks wrong, Builder files a `test-dispute` in its result file; Planner or the owner rules on it.
- Builder may add unit tests inside its own path.
- A task is not done until the new acceptance tests pass, the module's full suite passes, and contract validation passes.

### 9.6 Error protocol

1. **Report (Builder):** `ops/errors/<id>.report.md` with the command run, the full unedited output, expected versus actual, files touched, and what was already tried.
2. **Diagnosis (Planner):** `<id>.diagnosis.md` with exactly one class: `implementation bug`, `contract violation`, `test is wrong`, `spec unclear`, `environment or dependency`, or `cross-module`. Then a **fix plan**: ordered steps, files, and the commands that prove the fix.
3. **Fix:** Builder by default. Planner may patch directly on `planner/fix-<id>` only when the change is small (about 30 lines, one file) and the path has `Lock: none`. Builder then runs the tests and reports.
4. **Limits:** after two failed fix attempts on one error, both stop, write down what they learned, and escalate to the module owner. `cross-module` and `contract violation` errors always go to the human owners and are never fixed by a helper role alone.
5. **Verify:** re-run the failing command, then the module suite, then contract validation.

### 9.7 Same commands, same environment

- One command per job, identical for humans and both helper roles: `make test-<module>`, `make test-contracts`, `make slice`, `make lint`.
- Pinned versions, lockfiles, a current `.env.example`, no machine-specific paths.
- CI runs the same commands on every PR. A red PR cannot merge.

### 9.8 What each role can see

- Neither role sees the other's terminal or the humans' machines. Only committed files, PR text and pasted output are shared.
- Planner can push only after the repo is attached to its session (D12). Until then it works from files shared in chat.

### 9.9 Always

- Every helper task names one owner and one path.
- A helper decision is logged in `/decisions/` as `unconfirmed`. An unconfirmed decision is not a decision.
- The module's human owner reviews and understands every helper-written line before merging (section 10).

## 10. Academic integrity

Each member must be able to explain every line merged in their own modules at the viva. Helper-written code is reviewed and understood by the owner before it merges.

## 11. Cut order if time runs short `[PROPOSED]`

Cut in this order, one step at a time, each with a `/decisions/` entry and a note to the supervisor, because cuts change what the proposal promised:
1. API-based demos in the Tools Guide (keep an offline prompt-engineering activity).
2. Lessons in chapters 5 and 8, reduced to one each.
3. Final Project Workspace reduced to a guided template.
4. Teacher dashboard reduced to a results table and an unlock button.

Never cut: the player, the quiz gate, the chain Dataset Builder to Training Workspace to predict (chapter 7), Progress unlock, bilingual support.

## 12. Open decisions

| # | Decision | Blocks |
|---|---|---|
| D1 | Where training runs: offline lab PCs, one school server, or cloud | Training API |
| D2 | Allowed models for scratch and fine-tune; settings ranges | Training API |
| D3 | Urdu narration: TTS (test several engines on one paragraph) or recorded voice | first scene |
| D4 | Real deadline (5 or 7 months) and next committee checkpoint | all planning |
| D5 | Confirm boundary rulings in section 4 | first PR |
| D6 | Measurable success criteria for the committee | defence |
| D7 | Quiz levels (Medium, High, Final): order and pass rule per level; retry limit and cooldown after a fail; chapter-level versus lesson-level gating. Settled: students progress in sequence only, only teachers unlock out of order | Quiz and Progress |
| D8 | Chatbot and text/image generation: API or local, offline fallback, who holds keys | Tools Guide, chatbot |
| D9 | Confirm access codes (section 5.10), what happens if the teacher forgets the teacher code, database, who owns `/services/auth` and `/apps/shell` | first PR |
| D10 | Confirm the stack in section 6 | first PR |
| D11 | Who reviews the Urdu content for accuracy | content |
| D12 | Repo on GitHub, who administers it, who merges, how the Builder runs (local CLI or cloud), and attaching the repo to the Planner's session so it can push | day one |
| D13 | How the final exam project is assessed: rubric, who grades (teacher or automatic metrics), and whether it is required to complete the course | Final Project Workspace |
| D14 | Teacher dashboard scope: which results are shown (scores, attempts, levels, weak concepts, activity, final project), class versus student views, export | Teacher dashboard |

## 13. Changing this file

Any change to AGENTS.md needs both members' approval and an entry in `/decisions/`.
