# Live Scene player

**Owner:** Majid

A deterministic TypeScript engine, a React view and a visible offline demo.
This package does not import the real stage, widget host, shell or progress store.
The demo fixture exercises the engine; it is not the finished Lesson 1.1.

## Open the preview

From the repository root, after installing dependencies:

```sh
python tools/dev.py preview
```

Open the address printed by Vite (normally http://127.0.0.1:4320).
The demo starts automatically. Watch the teacher walk/reach and the apple
highlight. Pause, change speed, switch captions to Roman Urdu, or repeat a beat.
At the activity choose Apple or Another object; the result is computed by
comparing the chosen value to the widget configuration. The three lower panels
show emitted events, the current lesson context and missing-audio defects.

`python tools/dev.py preview-build` writes dist/preview using relative asset URLs.
Serve that directory with any plain file server to run without internet.
The preview has no audio files; it intentionally uses timed captions and logs
an audio_missing defect for each entered beat. No recorded-video lesson is used.

## Ports

| Port       | Responsibilities                                                | Provider later   |
| ---------- | --------------------------------------------------------------- | ---------------- |
| StagePort  | setup, snapshot, restore, perform, setTimeScale                 | P1-stage-01      |
| WidgetHost | mount, onChange, onComplete, onError, unmount, optional setLang | P1-widgets-01    |
| AudioPort  | play, pause, resume, stop, setRate, durationMs                  | P1-shell-01      |
| progress   | emit contract-shaped progress events                            | P1-progress-01   |
| context    | publish read-only lesson context                                | Progress/chatbot |
| identity   | studentId, pcId, newId, now                                     | Shell/progress   |
| log        | receive structured defects                                      | Shell            |

The public types are in src/engine/types.ts, re-exported from src/index.ts.
The engine advances only with tick(deltaMs). The preview supplies a frame clock;
tests can supply a manual clock. No clock, browser or randomness is read by the
engine. Both scripted and student actions use performAction and stage.perform.
Back and repeat restore the stage snapshot taken before that beat's first setup.
Completed beat events are not emitted again when replaying. Widget callbacks are
scoped to each mount, so old callbacks cannot change a new beat or retry.

PlayerView takes player, labels and optional stage/activity slots, onHint and
reduceMotion. All control strings come from PLAYER_LABEL_IDS; the shell supplies
them later. The preview labels are centralized in preview/labels.ts. Layout uses
logical CSS; the stage is always unmirrored. The preview's labels are English,
with English/Roman Urdu demo captions supplied by the exact fixture strings.

## Checks

```sh
python tools/dev.py test-player
python tests/acceptance/P1-player-01/check_p1_player_01.py
```

Acceptance fixtures remain byte-for-byte copies. Schemas and acceptance tests
are Planner-owned. Real characters, audio, widgets, app routing, progress storage
and lesson content belong to their subsequent tasks. A port change requires
this package owner's review.
