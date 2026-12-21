# P1-player-01: Live Scene player (engine, view and a visible preview)

| Field | Value |
|---|---|
| Status | spec-approved (Majid authorized approval and merge in chat on 2026-11-21) |
| Owner | Majid |
| Lock | builder:majid |
| Branch | `build/P1-player-01` |
| Path | `packages/player/` (`src/engine`, `src/view`, `src/index.ts`, `preview`, `fixtures`, `tests`, `README.md`, `package.json`, `tsconfig.json`, `vite.config.ts`), `tools/dev.py` (add the jobs `preview` and `preview-build` only), `.github/workflows/ci.yml` (one added line), `package-lock.json` (a consequence of the new dependencies) |
| Contracts used | `scene`, `strings`, `widget-props`, `widget-result`, `progress-event`, `lesson-context`, `constants` (read only; `contracts/` is not touched) |
| Needs | P0-02 and P1-contracts-01 merged (they are) |
| Blocks | P1-stage-01 and P1-shell-01 (they plug into the ports in section 6), P1-widgets-01, L1.1-scene |

## 1. Goal

Build the part of the product that plays a lesson: a scene file and a strings file go in, a lesson plays beat by beat with captions, controls, a widget slot and the right progress events coming out. It must also be **visible the day it is built**: `python tools/dev.py preview` opens a page in the browser that plays a small demo lesson, so Majid sees what exists without reading code. The real characters, the real widgets and the real app shell do not exist yet, so the player talks to them through **ports** (section 6) and the preview plugs in simple stand-ins.

## 2. Design decisions this spec makes

The Planner made these so the work is not blocked. Each is logged as `unconfirmed` in `decisions/2026-11-21-player-design-p1.md`. Questions are in section 12.

1. **Two layers.** The **engine** (`src/engine`) is plain TypeScript: no React, no DOM, no timers, no real clock, no randomness. It moves only when something calls `tick(deltaMs)`. The **view** (`src/view`) is React and only draws engine state and forwards clicks. This is what lets the whole lesson logic be tested in milliseconds and makes `scene = f(state)` true.
2. **Autopilot and student actions share one code path.** A scripted action from the scene and a student click both go through `performAction`. There is no second, special path for "the lesson plays itself".
3. **Results are computed, never scripted.** Text with `{{name}}` placeholders is filled from the widget's real result. The player never invents a number.
4. **Ports instead of imports.** The player never imports the stage, a widget, the audio code, the progress store or the shell. It is given objects that fit a port. The only package it depends on in code is React.
5. **Back and repeat use a stage snapshot.** Before each beat starts, the player asks the stage for `snapshot()` and goes back with `restore()`. Player v1 therefore needs no knowledge of what the stage holds.
6. **Types are written by hand for now.** The player declares the scene, event and context shapes it needs in `src/engine/types.ts`. When P1-contracts-03 generates types from the schemas, the hand-written file is replaced by an import. The acceptance script validates the player's output against the real schemas, so a drift fails now.
7. **The preview is a real product surface, not a test page.** It lives in `preview/`, builds with Vite, works offline, and is what the shell and the lesson tasks will later grow from. English labels only (the shell owns the language runtime).
8. **Build output goes to `packages/player/dist/preview`** (`dist/` is already ignored by git, ESLint and Prettier).

## 3. Files to create or change

| File | What |
|---|---|
| `packages/player/src/engine/` | the engine (section 5); split into files as you like (`types.ts`, `index.ts`, and others), everything exported through `src/engine/index.ts` |
| `packages/player/src/view/PlayerView.tsx` | the React view (section 8) |
| `packages/player/src/index.ts` | exports the whole public API: `export * from "./engine/index"`, `PlayerView`, `PLAYER_LABEL_IDS`, and the view's types |
| `packages/player/preview/index.html`, `main.tsx`, `preview.tsx`, `labels.ts` | the preview (section 9) |
| `packages/player/fixtures/demo-lesson/scene.json`, `strings.json` | **byte-for-byte copies** of `tests/acceptance/P1-player-01/fixtures/demo-lesson/` (they are already prettier-clean; do not reformat) |
| `packages/player/vite.config.ts` | root `preview`, `base: "./"`, React plugin, `build.outDir` `../dist/preview`, `emptyOutDir` true |
| `packages/player/package.json` | dependencies (section 10), scripts `preview` (`vite`) and `preview:build` (`vite build`), keep `test` and `typecheck` |
| `packages/player/tsconfig.json` | `jsx: react-jsx`, `resolveJsonModule`, `lib` `["ES2022","DOM"]`, include `src`, `tests`, `preview`, `vite.config.ts` (`.ts` and `.tsx`) |
| `packages/player/tests/` | your own unit tests; keep or replace `smoke.test.ts` |
| `packages/player/README.md` | owner line kept; what the package is; how to open the preview with `python tools/dev.py preview`; the ports in one table |
| `tools/dev.py` | add jobs `preview` (`npm run preview --workspace @learnai/player`) and `preview-build` (`npm run preview:build --workspace @learnai/player`) to `JOBS` and `job()`. Nothing else |
| `.github/workflows/ci.yml` | one added line at the end: `- run: python tests/acceptance/P1-player-01/check_p1_player_01.py` |
| `package-lock.json` | updated by `npm install`, committed |
| `plans/P1-player-01.result.md` | the Builder's report, at most 100 lines |

Do not touch `tests/acceptance/`, `contracts/`, `AGENTS.md`, `.gitignore`, ESLint or Prettier config, or any other package.

## 4. The demo lesson (fixture)

`tests/acceptance/P1-player-01/fixtures/demo-lesson/` holds a scene (`id` `1.1`, five beats `1.1.1` to `1.1.5`) and its strings. It is **test and preview data, not Lesson 1.1**: Lesson 1.1 is written later in `content/`. It exercises: timed actions (`move`, `act`), a start layout with two characters and one object, a timer beat, a student-action beat with a widget `demo-choice` (outputs `correct`, `wrong`), reactions, and placeholders (`{{score:percent}}`, `{{attempts:int}}`). Copy it exactly; the tests read their own copy and the acceptance script compares the two.

## 5. The engine

```ts
createPlayer({
  scene, strings, lang,
  stage:   StagePort,
  widgets: WidgetHost,
  audio:   AudioPort,
  progress: { emit(event) },
  context:  { publish(ctx) },
  identity: { studentId, pcId, newId(): string, now(): string },
  log(defect: { code: string; beatId?: string; detail?: string }): void,
}): Player
```

`Player` has: `getState()` (a copy), `subscribe(listener)` (returns an unsubscribe), `start()`, `tick(deltaMs)`, `pause()`, `resume()`, `setSpeed(0.5|1|1.5|2)`, `setLang("en"|"ur")`, `next()`, `back()`, `repeat()`, `performAction(target, name, args?)`, `retryWidget()`, `destroy()`.

`PlayerState` has: `lessonId`, `beatIds`, `beatIndex`, `beatCount`, `beatId`, `phase`, `clockMs`, `paused`, `speed`, `lang`, `caption`, `widgetState`, `widgetError`, `finished`, `canBack`, `canNext`, `completedBeats`.

The exact types are the ones the acceptance tests use (`tests/acceptance/P1-player-01/harness.ts` shows every port). Where this spec and the tests disagree, the tests win and the Builder writes a `spec-question`.

### 5.1 Behaviour rules

The tests check all of these. They are written here so the Builder does not have to read 42 tests to find them.

1. **Beat phases:** `pending`, `entering`, `playing`, `waiting` (a student-action beat after its actions and narration are done), `done`. A single `tick` moves at most one beat forward, however large `deltaMs` is.
2. **Beat length for a `timer` beat:** the larger of the narration time and the time of the last scripted action, plus `advance.ms`. Narration time is the audio duration when the audio port knows it, otherwise the caption time `max(2000, 55 * text.length)` milliseconds. A `studentAction` beat ends when the widget reports an accepted result and the reaction (if any) has been on screen for its caption time.
3. **Actions** run at their `at` time in order. `kind` is derived from the name: the eight character moves (`idle`, `listen`, `walk`, `reach`, `pick_up`, `carry`, `place`, `react`) are `move`, anything else is `act`. Scripted and student actions both call `stage.perform`.
4. **Events** are full contract events: `{schema_version: 1, id, type, at, pcId, studentId, data}`. `lesson_started` once; `beat_completed` once per beat id for the whole lesson (replaying a beat does not repeat it); `activity_completed {lesson, beat, score, attempts}` when an accepted result arrives on an `activity` beat.
5. **Lesson context** `{schema_version: 1, chapter, lesson, beat, widgetState}` is published on every beat entry and on every widget `onChange`. `widgetState` is `null` when the beat has no widget.
6. **Audio:** if the scene names no audio file for the language, or the port returns `null`, the player logs `audio_missing` once at beat entry and runs on caption time. It never crashes and never goes silent without saying so.
7. **Widget:** mounted when its beat starts with `{lang, initialState, config}`, unmounted when the beat ends. `onChange` updates `widgetState`. `onComplete(result)` is accepted only once per mount and only if valid; otherwise the player logs `bad_widget_result` (every time) and keeps waiting. A result is valid when `score` is a finite number from 0 to 1, `attempts` is an integer of at least 1, `details` is a plain object, and `outcomeId`, if present, matches `^[a-z][a-z0-9_]*$`. A result that arrives before the beat is ready is queued, not lost. `onError` sets `widgetError` and logs `widget_error`; `retryWidget()` mounts it again. `setLang` is forwarded to the widget (`setLang?`) and the widget is not remounted.
8. **Reactions:** the reaction string for the result's `outcomeId` replaces the caption. The placeholder values come from the result (`score`, `attempts`) and from `details`.
9. **Placeholders:** `{{name}}` and `{{name:percent|int|fixed1|fixed2}}`. A missing or non-numeric value is shown as `?` and logs `missing_placeholder` once per beat entry; it never shows `NaN`, `undefined` or the raw `{{...}}` text. (Matches `engine.acceptance.test.ts`.)
10. **Strings:** a missing string id logs `string_missing` once per beat entry; the player falls back to English, then to an empty caption.
11. **Language switch:** keeps the clock, the stage and the widget state, restarts the narration of the current beat from its start, and re-renders the caption.
12. **Navigation:** `next` works only on beats already completed; `back` goes to the previous beat and restores its stage snapshot; `back` on the first beat restarts it; `repeat` restarts the current beat. At the end of the lesson `finished` is true and the widget (if the last beat had one) is unmounted.
13. **Speed** changes the clock rate and calls `stage.setTimeScale` and `audio.setRate`. Any other value logs `bad_speed` and changes nothing.
14. **Determinism:** the same scene, strings, ports and `tick` sequence give the same events in the same order. The engine reads no clock and no random source; time comes only from `tick`, ids and timestamps only from `identity`.
15. **Defect codes** that `log` receives: `audio_missing`, `string_missing`, `missing_placeholder` (each once per beat entry), `bad_widget_result`, `bad_speed`, `widget_error` (each time).

## 6. The ports

| Port | The player calls | Real owner later | In this task |
|---|---|---|---|
| `StagePort` | `setup(start)`, `snapshot()`, `restore(s)`, `perform({target, kind, name, args})`, `setTimeScale(n)` | P1-stage-01 | stand-in in `preview/` |
| `WidgetHost` | `mount({beatId, name, props, onChange, onComplete, onError}) => {unmount(), setLang?(l)}` | P1-widgets-01 | stand-in `demo-choice` in `preview/` |
| `AudioPort` | `play(beatId, lang)`, `pause()`, `resume()`, `stop()`, `setRate(r)`, `durationMs(beatId, lang) \| null` | P1-shell-01 | the preview returns `null` (captions only) |
| `progress` | `emit(event)` | P1-progress-01 | the preview shows the events in a panel |
| `context` | `publish(ctx)` | the chatbot (Progress) | the preview shows it in a panel |
| `identity` | `studentId`, `pcId`, `newId()`, `now()` | P1-progress-01, shell | the preview uses fixed local values |

A port is described by its TypeScript type in `src/engine/types.ts`. When the stage, shell or widget host is built, it must fit the same type; a change to a port is a change to this package and goes through its owner.

## 7. What the shell and stage must give later (so nothing is a surprise)

- **P1-stage-01** implements `StagePort` over its own state and draws the scene (characters, objects, background) as a component the shell passes to `PlayerView` through the `stage` slot. It must make `snapshot()` and `restore()` return and accept plain JSON so Back works.
- **P1-shell-01** creates the player with real ports, owns the language setting and the labels (`PlayerView` takes `labels`: a map from the ids in `PLAYER_LABEL_IDS` to text), loads scene and strings files, and renders `PlayerView`. It also plays audio files through `AudioPort`.
- Until both exist, `python tools/dev.py preview` is the only visible surface. That is intended.

## 8. The view

`PlayerView({ player, labels, stage?, activity?, onHint?, reduceMotion? })`.

- Root element `[data-role="player"]` with `data-phase` (the player's phase) and `data-reduce-motion`.
- Areas: `[data-role="stage"]`, `[data-role="activity"]`, `[data-role="caption"]`, `[data-role="done"]` (only when the lesson is finished), `[data-role="widget-error"]` (only on a widget error), `[data-role="beat-strip"]`, `[data-role="controls"]`.
- Buttons, all real `<button type="button">`: `[data-control="back"]`, `play-pause`, `next`, `repeat`, `hint`, `retry`, `speed` (with `data-speed` 0.5, 1, 1.5, 2) and `lang` (with `data-lang` `en`, `ur`). Toggles have `aria-pressed`. A disabled control is really `disabled`.
- The beat strip has one item per beat with `data-beat-id`, `data-done`, and `aria-current="step"` on the current one.
- **All text** comes from `labels`, the caption, or the `stage` and `activity` slots. No text is written in the code (the acceptance script scans for it). `PLAYER_LABEL_IDS` lists: `control.back`, `control.play`, `control.pause`, `control.next`, `control.repeat`, `control.hint`, `control.retry`, `speed.0.5`, `speed.1`, `speed.1.5`, `speed.2`, `lang.en`, `lang.ur`, `widget.error`, `lesson.done`.
- The view subscribes to the player on mount and unsubscribes on unmount. It holds no lesson logic.
- Right-to-left must work: use logical CSS properties or no direction-specific CSS in this task, and do not assume left and right in the layout.

## 9. The preview

`preview/preview.tsx` exports `mountPreview(container, { clock? }) => { player, destroy() }`. `clock` is `{ onFrame(cb: (deltaMs: number) => void): () => void }` (it returns a stop function); the default uses `requestAnimationFrame`. The tests pass a manual clock. `preview/main.tsx` calls `mountPreview` on `#root`.

On open, the preview creates a player over the demo lesson in English and starts it. It shows:

- the `PlayerView` with a **stand-in stage**: an SVG with each character as a labelled shape carrying `data-character="<id>"` and `data-move="<current move>"`, each object as a shape with `data-object="<id>"` and `data-acted="true|false"`. Moves are shown as text on the shape and a position change; it does not have to look good, it has to show that the state changes. Its `snapshot()` and `restore()` are real.
- a **stand-in widget** `demo-choice`: two buttons `[data-demo-choice="a"]` and `[data-demo-choice="b"]`; the config's `correct` says which is right; it reports a valid result through `onComplete` (score 1 and outcome `correct`, or score 0 and outcome `wrong`; attempts counted).
- three panels under the player: `[data-panel="events"]` (every progress event as it is emitted, newest last), `[data-panel="context"]` (the latest lesson context), `[data-panel="defects"]` (every logged defect). These are the "what is happening inside" view.

`preview/labels.ts` holds the English labels, including `demo.choice.a` and `demo.choice.b` (the stand-in buttons). The preview's own panel titles are labels too.

`python tools/dev.py preview` starts the Vite dev server and prints the address. `python tools/dev.py preview-build` writes `packages/player/dist/preview/` (an `index.html` and assets, under 1 MB in total, no outside URLs). The built page must work from a plain file server with no internet.

## 10. Dependencies (exact versions, no `^` or `~`)

`dependencies`: `react` 19.3.1, `react-dom` 19.3.1. `devDependencies`: `@types/react` 19.3.0, `@types/react-dom` 19.3.0, `@vitejs/plugin-react` 6.3.0, `jsdom` 31.0.1, `vite` 8.3.8. The root already has `vitest` 5.1.1 and TypeScript. These were the current versions when this spec was written; if `npm install` rejects a version, stop and write a `spec-question`. Do not add any other dependency.

## 11. Steps

1. Start from the latest `main`; create `build/P1-player-01`; set `Lock` to `builder:majid` in a commit; open a **draft pull request** at once (workflow rule 8a).
2. Read `tests/acceptance/P1-player-01/harness.ts` and the three test files: they are the executable form of sections 5, 8 and 9. Do not edit anything in that folder.
3. Add the dependencies and scripts, `tsconfig`, `vite.config.ts`; run `npm install`; commit the lockfile.
4. Copy the two fixture files byte-for-byte.
5. Build the engine until `engine.acceptance.test.ts` passes; then the view until `view.acceptance.test.tsx` passes; then the preview until `preview.acceptance.test.tsx` passes.
6. Add the two jobs to `tools/dev.py` and the CI line.
7. Rewrite the package README.
8. Run the commands in section 12 until all pass. Open `python tools/dev.py preview` yourself and look at it: the lesson must play, the widget must answer, the panels must fill.
9. Write `plans/P1-player-01.result.md` (at most 100 lines: what you built, files touched, what you did not do, the commands with trimmed real output, no machine paths, 1 to 3 committee questions with short answers, and what Majid should click in the preview to see each feature). Mark the pull request ready. Do not merge.

## 12. Commands to run

```
npm ci
python -m pip install -e "services/training[dev]"
python tools/dev.py lint
python tools/dev.py typecheck
python tools/dev.py test-player
python tools/dev.py test
python tools/dev.py preview-build
python tests/acceptance/P0-02/check_p0_02.py
python tests/acceptance/P1-contracts-01/check_p1_contracts_01.py
python tests/acceptance/P1-player-01/check_p1_player_01.py
```

## 13. Acceptance tests (written by the Planner; the Builder may not edit them)

`tests/acceptance/P1-player-01/`: 60 Vitest tests in three files (42 engine, 11 view, 7 preview) plus `check_p1_player_01.py` with ten checks (files exist; fixtures identical and valid; the Vitest files pass; emitted events and contexts validate against the real schemas; the engine uses no browser, real time or randomness; no imports of other modules or outside the package; no text written in the view or preview code; the preview builds small and offline; dependencies pinned, JSX configured, lockfile updated; CI runs the check once and the result file is short). The Planner proved the tests satisfiable with a throwaway implementation and proved them sensitive by breaking that implementation in 56 ways (all caught) and the Python check in 13 ways (all caught). If a test looks wrong, write a `Test dispute:` in the result file; do not change it.

## 14. Out of scope

The real stage, characters and moves (P1-stage-01); real widgets (P1-widgets-01); the app shell, the language runtime, routing and loading files from disk (P1-shell-01); audio files and the audio engine behind `AudioPort`; the chatbot; the quiz; storing progress (P1-progress-01); generated TypeScript types (P1-contracts-03); cross-file content checks (P1-contracts-02); Lesson 1.1 itself; the Final Project; changing `AGENTS.md`, `contracts/` or any acceptance test.

## 15. Known limits of version 1 (logged, not bugs)

- Types are hand-written until P1-contracts-03.
- A scene `act` whose name is also one of the eight moves is treated as a `move`; P1-contracts-02 may forbid it.
- Back and repeat restore the stage only through `snapshot()`/`restore()`; a stage that cannot snapshot cannot go back.
- The preview is English only; the language runtime is the shell's job.

## 16. Questions for Majid

- **Q1 (preview):** is a plain stand-in stage (labelled shapes) acceptable until P1-stage-01, or do you want simple drawn characters in the preview now? Default: plain shapes; real art comes with the stage task.
- **Q2 (versions):** the dependency pins in section 10 are the latest at the time of writing. Default: use them as they are.
- **Q3 (speed):** speeds 0.5, 1, 1.5 and 2 are enough for students? Default: yes.
