# LearnAI Month 1 architecture

```mermaid
flowchart LR
    JSON[Validated scene JSON] --> Director[Async Director]
    Director --> Phaser[Phaser world and animated puppets]
    Director --> Port[Shared ModelPort]
    Student[Student edits and labels] --> Port
    Port --> Comlink[Comlink RPC]
    Comlink --> Worker[Web Worker: real perceptron]
    Worker --> Events[Typed mitt events]
    Events --> Phaser
    Events --> React[React UI and Zustand state]
```

The script decides **when** to spawn, walk, speak, transform, train, predict, and enable student control. The worker decides **what the model predicts**, which examples are wrong, and how weights change. Scene JSON is prohibited from storing a prediction's answer by the schema.

## Computation and timing

`Perceptron` is a small deterministic TypeScript model, seeded with `seedrandom("42")`. The exact same class is imported by the worker, unit tests, and `tools/model_trace.ts`. A training update is `label - prediction`, multiplied by learning rate `0.18` and the appropriate feature. Every step emits `weights_updated`, including steps where no change is needed.

The Director calls one model step, then waits 600 milliseconds of scene time. At 2× speed this is about 300 ms wall time; at 0.5× it is about 1200 ms. Pause freezes the pacing clock and Phaser tweens. A worker RPC already in flight can finish once; no new steps are dispatched while paused. The smoke test settles that in-flight boundary before verifying the pause.

## Live visuals

Characters are Phaser containers composed of five separately rasterized SVG layers: body, head, face, left arm, right arm. The engine updates idle motion continuously and increases arm swing during scripted walking. Model events change Robo's expression and motion. The SVG layers are source artwork, not a prerecorded lesson or a sequence of clickable screenshots.

Mango sprites fly along curved tween paths to positions computed directly from `color` and `size`. On arrival they become label-colored Phaser circles. Boundary drawing clips `w1*x + w2*y + b = 0` to the feature square, handles vertical and degenerate lines, and tweens endpoints for 300 ms. This geometric rendering is not prediction logic. No renderer calls a model classifier.

Three separate background layers provide subtle parallax. Character and parallax clocks stop on pause, avoiding a phase jump on resume. FPS is measured from Phaser's **raw**, unsmoothed frame delta; dropped frames are retained in the sample window.

## Student control

What if pauses the scene and captures its world positions and reaction state. Weight sliders call `ModelPort.setWeights`. Feature and label fields call `ModelPort.setDataset`. The student's Teach button calls **the exact same `ModelPort.trainStep` used by the Director**. Resume preserves these new weights and data. Learn from my changes starts additional real epochs without resetting the seed state. Restart intentionally restores the original dataset and seed.

Replay previous step cancels the current command, executes the most recent completed command, then remains paused. On resume the interrupted command starts again against the current model; replaying a training command performs actual additional training rather than playing cached outcomes.

## Language and offline operation

`i18next` holds English and Urdu strings. Urdu sets `html[dir=rtl]`. The Phaser frame has `dir=ltr` and unchanged feature coordinates. Nunito, Noto Nastaliq Urdu, SVG art, worker code, and the mathematical model are included in the production bundle. No network requests to third-party hosts are needed at runtime. Development and installation need internet once. Full offline reload is provided by the desktop/local server, not a claimed browser service worker.

Month 1 dialogue is text. Recorded voice production, advanced facial rigs, complete Chapter 3 activities, and the image-training pipeline remain on their stated roadmap months.

## Module interfaces

- M1 owns `SceneScript`, `Command`, `WorldPort`, `Director`, and rendering.
- M2 shares `ModelPort` for edits, labels and future activities.
- M3 and M4 have reserved folders and documented contracts; no fake webcam or image trainer is exposed.
- M5–M8 receive `progress`, `prediction` and `training_done` events, plus a bilingual five-question `quiz.json` with a 70% passing score. No Chapter 4 unlock is claimed in this slice.
- FastAPI exposes a local health check, real numeric prediction endpoint, and explicit capability metadata. Tauri's sidecar binds only to `127.0.0.1:8765`.
