# P1-contracts-01: JSON Schemas, concept map and constants

| Field | Value |
|---|---|
| Status | spec-approved (by Majid in chat on 2026-11-21; Khuzaima has not read it, see `decisions/2026-11-21-majid-does-both-sides-for-now.md`) |
| Owner | Both (`contracts/` changes only by a pull request approved by both); Majid approves first, Khuzaima before merge |
| Lock | builder:majid |
| Branch | `build/P1-contracts-01` |
| Path | `contracts/`, `tools/contracts.py`, `tools/dev.py` (only the `contracts()` function, plus removing the top-level `import json` if `contracts()` was its only user), `.github/workflows/ci.yml` (one added line) |
| Contracts used | none (this task creates them) |
| Needs | P0-02 merged (it provides `tools/dev.py`, CI and the `jsonschema` dev dependency) |
| Blocks | P1-player-01, P1-stage-01, P1-widgets-01, P1-quiz-01, P1-progress-01 and both lesson specs for Lesson 1.1 |

**One exception to say out loud.** `AGENTS.md` section 6 tells a Builder never to edit `contracts/`. This spec names `contracts/` as its path on purpose, because creating the contracts is the whole task. The safeguard is the pull request: both members must approve it, and the Builder may not touch the acceptance tests that judge it.

## 1. Goal

Turn the agreed shapes in `AGENTS.md` section 3A and `docs/architecture.md` section 3 into JSON Schemas, one concept map and one constants file, with a command that checks them. After this task the player, quiz, progress and widgets can each be built against a contract that a machine enforces, and a scene, quiz or event file that breaks the rules fails in CI instead of in a student's lesson.

## 2. Design decisions this spec makes

The Planner made these choices so the work is not blocked. Each is logged as `unconfirmed` in `decisions/2026-11-21-contract-design-p1.md`, and each is easy to change before approval. Questions Q1 to Q6 in section 10 ask the owners about the ones that matter most.

1. **JSON Schema draft 2020-12.** All schemas share one base `$id` URL (`https://learnai.example/contracts/<name>.schema.json`; the address is only a name, nothing is fetched) and share definitions through `common.schema.json`.
2. **One string id per narration line.** `strings.json` holds `en` and `ur` under each id, so a beat needs a single `narration.string`, not one id per language. This corrects the draft in `docs/architecture.md` section 3, which listed two.
3. **Beat ids count beats, not parts.** A beat id is `<chapter>.<lesson>.<n>` with `n` = 1, 2, 3 in timeline order (`1.1.1` ... `1.1.9`). The part (`example`, `simple`, `technical`, `activity`) is the beat's `type`. This is how a lesson can have nine beats.
4. **Language-neutral.** The schemas know two language codes, `en` and `ur`. They do not say which script `ur` text uses, and there is no text-direction field. The language decision (voice in Urdu or English, captions in Roman Urdu or English, English labels and quizzes) is not confirmed by Khuzaima, and this keeps the schemas valid whichever way it goes.
5. **Numbers in text are placeholders.** `{{name}}` or `{{name:format}}`, with format one of `percent` (0 to 1 shown as 80%), `int`, `fixed1`, `fixed2`. The player fills them from the widget's real result. A text with a malformed `{{` is invalid.
6. **An action is `move` or `act`.** `move` is a character move and its `name` must be one of the eight moves. `act` is anything else (an object, a widget) and its `name` is free. This is how "an unknown move is caught by contract validation" in `AGENTS.md` is made true.
7. **Quiz levels are `topic`, `lesson`, `chapter`** (D7). The Medium, High and Final tags are not in the schema; adding them later is an additive change.
8. **Every progress event carries `pcId` and `at`**, and an `id` that is a UUID, so events made offline on different PCs never collide (D24). Slice 1 uses fixed local values until accounts exist.
9. **Cross-file rules are not here.** A schema cannot say "this string id exists in strings.json" or "this concept was introduced earlier". Those checks come in P1-contracts-02, and the fields they need are already in these schemas, so adding them breaks nothing.

## 3. Files to create or change

| File | What |
|---|---|
| `contracts/schemas/common.schema.json` | shared definitions (section 4.1) |
| `contracts/schemas/strings.schema.json` | the strings file |
| `contracts/schemas/scene.schema.json` | the scene file and its beats |
| `contracts/schemas/quiz-bank.schema.json` | a chapter or lesson quiz |
| `contracts/schemas/progress-event.schema.json` | one progress event |
| `contracts/schemas/widget-manifest.schema.json` | what a widget promises |
| `contracts/schemas/widget-props.schema.json` | what a widget receives |
| `contracts/schemas/widget-result.schema.json` | what a widget reports |
| `contracts/schemas/lesson-context.schema.json` | the message the player publishes for the chatbot |
| `contracts/schemas/concepts.schema.json` | the shape of the concept map |
| `contracts/schemas/constants.schema.json` | the shape of the constants file |
| `contracts/concepts.json` | the concept map (section 5) |
| `contracts/constants.json` | `PASS_THRESHOLD` and `CHAPTER_COUNT` |
| `contracts/README.md` | rewritten (section 6, step 7) |
| `tools/contracts.py` | the checker (section 7) |
| `tools/dev.py` | `contracts()` calls `tools/contracts.py`; the `json` import goes if nothing else uses it (ruff F401); nothing else changes |
| `.github/workflows/ci.yml` | one added step that runs this task's acceptance script |
| `plans/P1-contracts-01.result.md` | the Builder's report, at most 80 lines |

Delete `contracts/schemas/.gitkeep`. Keep `contracts/stubs/.gitkeep`: stubs are written by each provider in its own task.

## 4. The schemas

Every schema is draft 2020-12 with `$schema`, `$id`, `title` and `description`. In every object below, a property that is not listed is **not allowed** (`additionalProperties: false`, or `unevaluatedProperties: false` where `allOf` or `oneOf` is used), except the free-form objects named in each table. A typo in a file must fail, not pass silently. Every schema that describes a stored or shared file has `schema_version`, which must equal 1.

### 4.1 `common.schema.json` (only `$defs`)

| Definition | Rule |
|---|---|
| `schemaVersion` | the number 1 |
| `lang` | `en` or `ur` |
| `chapter` | integer 1 to 10 |
| `lessonId` | `^(10\|[1-9])\.[1-9]$` (for example `1.1`, `10.3`) |
| `beatId` | `^(10\|[1-9])\.[1-9]\.[1-9][0-9]*$` (for example `1.1.4`) |
| `conceptId`, `outcomeId` | `^[a-z][a-z0-9_]*$` |
| `name` | `^[a-z][a-z0-9_-]*$` (character, rig, asset and widget names) |
| `stringId` | `^[A-Za-z0-9]+(\.[A-Za-z0-9_]+)+$` (at least one dot, ASCII only) |
| `audioFile` | `^(10\|[1-9])\.[1-9]\.[1-9][0-9]*\.mp3$` |
| `score` | number from 0 to 1 |
| `timestamp` | ISO 8601 date and time with a zone, by pattern `^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]+)?(Z\|[+-][0-9]{2}:[0-9]{2})$` (do not rely on `format`, the validator ignores it) |
| `uuid` | lower-case 8-4-4-4-12 hex, by pattern |

### 4.2 `strings.schema.json`

`{ schema_version, strings }`, both required. `strings` maps a `stringId` to an entry. An entry has `en` (required) and `ur` (optional), each a non-empty text. A text may not contain `{{` unless it starts a valid placeholder (section 2, point 5); use a negative lookahead `\{\{(?![a-z][a-z0-9_]*(:(percent|int|fixed1|fixed2))?\}\})` in a `not` + `pattern`. `ur` is optional here because quiz and widget text is English only; scene narration needs both, and that is a cross-file rule for P1-contracts-02.

### 4.3 `scene.schema.json`

Top level, all required: `schema_version`, `id` (`lessonId`), `chapter` (`chapter`), `lesson` (integer 1 to 9), `introduces` (array of `conceptId`, at least one, no duplicates), `builds_on` (array of `conceptId`, may be empty, no duplicates), `beats` (array, at least one).

A **beat** has required `id` (`beatId`), `type` (`example`, `simple`, `technical` or `activity`), `narration`, `animation`, `advance`, and optional `widget` and `reactions`.

| Part | Rule |
|---|---|
| `narration` | `string` (required, a `stringId`) and optional `audio` with optional `en` and `ur`, each an `audioFile` |
| `animation` | `actions` (required array, may be empty) and optional `start` |
| `animation.start` | optional `background` (non-empty text), `characters` (array of `{id, rig, at}`), `objects` (array of `{id, asset, at}`). `id`, `rig`, `asset` are `name`; `at` is `{x, y}`, each a number 0 to 100 (percent of the stage) |
| action, `do: "move"` | required `at` (integer, milliseconds from the beat's start, at least 0), `do`, `target` (`name`), `name` (one of `idle`, `listen`, `walk`, `reach`, `pick_up`, `carry`, `place`, `react`); optional `args` (free object) |
| action, `do: "act"` | the same, but `name` is any `name` |
| `widget` | required `name` (`name`); optional `initialState` (free object), `config` (free object), `outputs` (array of keys, no duplicates, each `^[a-z][a-z0-9_]*$`): the keys of the widget result's `details` that this beat's text may use as placeholders |
| `reactions` | optional object. Each key is an `outcomeId`, each value a `stringId`. Allowed only on a beat that has a `widget` |
| `advance` | required `on` (`studentAction` or `timer`). `timer` requires `ms` (integer, at least 0). `studentAction` must not have `ms`, and the beat must have a `widget` |

### 4.4 `quiz-bank.schema.json`

Top level, all required except `lesson`: `schema_version`, `scope` (`chapter` or `lesson`), `chapter`, `lesson` (`lessonId`), `questions` (at least one).
- `scope: "chapter"`: `lesson` must be absent, and every question has `level: "chapter"`.
- `scope: "lesson"`: `lesson` is required, and every question has `level` `topic` or `lesson`.

A **question** has all of: `id` (`^(10|[1-9])\.([1-9]\.)?Q\.[1-9][0-9]*$`, for example `1.Q.3` or `1.1.Q.2`), `lesson` (`lessonId`, the lesson it tests), `type` (`mcq`), `level` (`topic`, `lesson` or `chapter`), `concepts` (array of `conceptId`, at least one, no duplicates), `stem` (`stringId`), `options` (2 to 6 items `{id, text}`, `id` one letter `a` to `f`, `text` a `stringId`), `correctOptionId` (one letter `a` to `f`), `explanation` (`stringId`, shown for every wrong answer).

### 4.5 `progress-event.schema.json`

One event. Common fields, all required: `schema_version`, `id` (`uuid`), `type`, `at` (`timestamp`), `pcId` (non-empty text), `data` (object). `studentId` (non-empty text) is required except for a class-wide unlock. Exactly one of these types, with exactly these `data` fields and no others:

| `type` | `data` |
|---|---|
| `lesson_started` | `lesson` |
| `beat_completed` | `lesson`, `beat` |
| `activity_completed` | `lesson`, `beat`, `score`, `attempts` (integer, at least 1) |
| `quiz_submitted` | `chapter`, `scope` (`chapter` or `lesson`), `score`, `attempts` (integer, at least 1); `lesson` is required when `scope` is `lesson` and optional otherwise |
| `chapter_passed` | `chapter` |
| `chapter_unlocked` | one of: `{chapter, via: "sequence", scope: "student"}`; `{chapter, via: "teacher", scope: "student", teacherId}`; `{chapter, via: "teacher", scope: "class", teacherId, classId}`. A `scope: "class"` event has **no** `studentId` |
| `concept_mastered` | `concept` |
| `final_project_started` | no fields |
| `final_project_submitted` | `result` (free object) |

### 4.6 The widget schemas

- `widget-manifest.schema.json`: `{schema_version, name, outcomes, details}`, all required. `outcomes` is an array (may be empty) of `{id (outcomeId), meaning (non-empty text)}`. `details` is an array (may be empty) of `{key (^[a-z][a-z0-9_]*$), type}` with `type` one of `number`, `string`, `boolean`. This is where a widget declares the outcome ids and result keys that a scene may react to.
- `widget-props.schema.json`: `{lang (lang), initialState (free object), config (free object)}`, all required. No `schema_version`: it is a runtime message.
- `widget-result.schema.json`: `{score (score), attempts (integer, at least 1), details (free object)}` required, `outcomeId` (`outcomeId`) optional. No `schema_version`.

### 4.7 `lesson-context.schema.json`

`{schema_version, chapter, lesson (lessonId), beat (beatId), widgetState}`, all required. `widgetState` is a free object or `null` (a beat with no widget).

### 4.8 `concepts.schema.json` and `constants.schema.json`

- Concepts: `{schema_version, concepts}`; `concepts` has at least one item `{id (conceptId), chapter (chapter), label: {en}}`, with `lesson` (`lessonId`) optional. `label.en` is non-empty text.
- Constants: `{schema_version, PASS_THRESHOLD (score), CHAPTER_COUNT (the number 10)}`, all required.

## 5. The concept map

`contracts/concepts.json` lists exactly these 59 ids, each with its chapter, a short English `label` in sentence case (for example `{ "id": "rule_based_program", "chapter": 1, "label": { "en": "Rule-based program" } }`), and **no** `lesson` yet (each lesson spec adds the lesson when it introduces the concept). The ids and chapters are checked by the acceptance script, which holds the same list.

| Ch | Ids |
|---|---|
| 1 | `ai`, `rule_based_program`, `learned_program`, `narrow_ai` |
| 2 | `data`, `data_type`, `feature`, `label`, `dataset`, `data_quality`, `sampling_bias` |
| 3 | `model`, `training`, `prediction`, `supervised_learning`, `train_test_split`, `generalization`, `unsupervised_learning`, `clustering` |
| 4 | `accuracy`, `error_types`, `confusion_matrix`, `overfitting`, `underfitting` |
| 5 | `neuron`, `layer`, `weight`, `neural_network`, `loss`, `epoch` |
| 6 | `pixel`, `image_as_numbers`, `filter`, `feature_detection`, `model_attention` |
| 7 | `image_classification`, `dataset_preparation`, `training_from_scratch`, `transfer_learning`, `fine_tuning`, `evaluation_on_new_data` |
| 8 | `token`, `text_as_numbers`, `next_word_prediction`, `intent`, `retrieval`, `hallucination` |
| 9 | `generative_model`, `prompt`, `context`, `prompt_iteration`, `image_generation` |
| 10 | `fairness`, `ai_bias`, `privacy`, `personal_data`, `misinformation`, `deepfake`, `verification` |

`contracts/constants.json` is `{ "schema_version": 1, "PASS_THRESHOLD": 0.7, "CHAPTER_COUNT": 10 }`.

## 6. Steps

1. On `build/P1-contracts-01`, started from the latest `main` (after P0-02 is merged), write the eleven schema files exactly as section 4 says. Do not add or remove a field, a rule or an enum value. If a rule seems wrong, stop and write a `spec-question` in the result file.
2. Write `contracts/concepts.json` and `contracts/constants.json` (section 5).
3. Write `tools/contracts.py` (section 7) and make `contracts()` in `tools/dev.py` run it. The job keeps its name `test-contracts`.
4. Delete `contracts/schemas/.gitkeep`.
5. Add one step to the end of the existing CI job steps: `python tests/acceptance/P1-contracts-01/check_p1_contracts_01.py`.
6. Run the commands in section 9 until they all pass on your machine.
7. Rewrite `contracts/README.md`: the owner line; the list of files and what each is for; how to change a contract (a pull request approved by both; an additive change keeps `schema_version`; a breaking change bumps it, includes a short migration note and needs both approvals); the command `python tools/dev.py test-contracts`.
8. Write `plans/P1-contracts-01.result.md`, at most 80 lines: what you built, the files you touched, what you did not do, the commands with their **trimmed** real output (the pass or fail summary lines, not full logs), no machine paths, and 1 to 3 committee questions with short answers. Open the pull request. Do not merge it.

## 7. `tools/contracts.py`

```
python tools/contracts.py [--contracts-dir DIR]
```

`DIR` defaults to the repository's `contracts/`. The tool:
1. loads every `schemas/*.schema.json`; fails if a file is not valid JSON, is not a valid draft 2020-12 schema, or has no `$id`;
2. builds one `referencing` registry from all of them, so `$ref` between files works;
3. validates `concepts.json` against `concepts.schema.json` and `constants.json` against `constants.schema.json`;
4. fails if two concepts share an id;
5. prints `N schemas checked` and `M data files checked` (here `M` is 2), and exits 0; on any failure it prints what failed and exits non-zero.

It needs only `jsonschema` (already a dev dependency of the training service). `python tools/dev.py test-contracts` runs it. Never print a success line without the counts.

## 8. Acceptance tests (written by the Planner, the Builder may not edit)

`tests/acceptance/P1-contracts-01/check_p1_contracts_01.py`. It holds 13 valid example documents, 12 progress-event examples and 86 "must fail" documents, each of which is a valid one with a single defect. The Planner proved the script satisfiable with a throwaway implementation and proved it sensitive by weakening that implementation in seven ways (six were caught; the seventh change did not alter behaviour). It checks, one line each: the files exist; every schema is valid and has `$id`, `title`, `description` and `schema_version`; every valid example is accepted; every one-defect document is rejected; `concepts.json` holds exactly the 59 planned ids; the constants; `test-contracts` prints both counts; `tools/contracts.py` fails on six kinds of broken contracts; CI runs the script and the README is updated.

If a test looks wrong, do not change it. Write a `Test dispute:` in the result file.

## 9. Commands to run

```
npm ci
python -m pip install -e "services/training[dev]"
python tools/dev.py test-contracts
python tools/dev.py lint
python tools/dev.py typecheck
python tools/dev.py test
python tests/acceptance/P0-02/check_p0_02.py
python tests/acceptance/P1-contracts-01/check_p1_contracts_01.py
```

## 10. Out of scope

TypeScript types and a TypeScript validator (P1-contracts-03); cross-file checks such as "every string id exists", "every concept was introduced earlier", "every placeholder is in the widget's outputs", "the correct option exists", "beats are in part order", "the beat id starts with the lesson id" (P1-contracts-02); the Training API and dataset manifest (they wait for D2); access, class and sync records (Phase S); any stub, scene, quiz or lesson content; changing `AGENTS.md` or the docs.

## 11. Questions for the owners

**Answered by Majid on 2026-11-21: Q2 to Q6 take the default. Q1 is decided together with the Lesson 1.1 scenes; until then the eight moves stand, and the Builder adds nothing.** The questions stay here as the record.

- **Q1 (Majid): the character moves.** `AGENTS.md` lists eight: `idle`, `listen`, `walk`, `reach`, `pick_up`, `carry`, `place`, `react`. Your lesson-visual notes list others (`look`, `hold`, `present`, `point`, `examine`, `think`). Default: the eight above now; P1-stage-01 proposes any additions, and adding names is an additive change. A lesson that needs `present` or `point` cannot be written until they are added.
- **Q2 (both): one string id per narration line** instead of one per language (section 2, point 2). Default: one.
- **Q3 (Khuzaima): the widget manifest.** A widget declares its outcome ids and result keys in a manifest, and a scene may only react to what the manifest lists (checked in P1-contracts-02). Default: yes.
- **Q4 (both): script of `ur` text.** Default: not enforced now. Once the language decision is confirmed, a rule can reject Arabic-script characters in `ur` if captions are Roman Urdu.
- **Q5 (both): `pcId`, `at` and a UUID `id` on every event, and `studentId` on every event except a class-wide unlock.** Slice 1 uses fixed local values. Default: yes.
- **Q6 (Khuzaima): `quiz_submitted` carries `scope` and, for a lesson quiz, `lesson`**, so Progress can tell practice from the gating chapter quiz. Default: yes.
