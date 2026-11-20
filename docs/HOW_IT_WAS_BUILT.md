# LearnAI: how the current prototype was built

## What this repository represents

This is exploratory work used to agree the product's teaching, visuals and interactions. It is **not a completed curriculum**. The current mango activity covers part of Lesson 3.1's supervised-learning principle: examples come with correct answers. The intended main Spam SMS lesson is still planned.

The curriculum has ten chapters and 27 planned lessons, including the added 3.3 unsupervised-learning lesson. Quizzes are planned at topic, lesson and chapter boundaries. The Final Project Workspace follows Chapter 10 and has no lessons or quiz. See `curriculum.md` for the complete list.

## Code structure

```text
frontend/src/app/       React workspace, controls, translations and narration UI
frontend/src/engine/    Director, event bus, clock, scene rendering and actor code
frontend/src/ai/        Actual perceptron, worker service and Comlink connection
backend/               FastAPI scaffold, reference math and Python tests
content/chapters/
  ch03_how_machines_learn/
    lesson03_01_learning_from_examples/
      activities/mango_sorting/
        scenes.json, dialogues.csv, images/, i18n/, narration/, quiz.json
    lesson03_02_training_versus_testing_data/  planning README only
    lesson03_03_learning_without_labels/      planning README only
tools/                 Validation, translation and asset-preparation scripts
experiments/audio/     Unintegrated numeric speech-assembly experiment
archive/legacy-prototype/  Earlier static experiment, not the active app
```

## How a scene runs

The TypeScript Director reads ordered commands from `scenes.json`. It asks Phaser to show characters and objects, move examples to the board, train the model and show predictions. A shared clock controls pauses and speed. An event bus carries actual model updates back to the scene and React controls.

Actions are scripted; outcomes are computed. Scene commands never supply a predicted answer. Student controls and the automatic demonstration call the same model service.

## How the model learns

The model runs in a Web Worker so training does not block rendering. Every mango has normalized color and size plus a binary teacher label. The model computes:

```text
score = w1 * color + w2 * size + bias
prediction = 1 when score >= 0, otherwise 0
error = correct_label - prediction
w1 += learning_rate * error * color
w2 += learning_rate * error * size
bias += learning_rate * error
```

The learning rate is 0.18 and demonstration seed is 42. Each update includes the actual old weights, new weights, prediction, teacher answer and remaining mistakes. The line comes from the zero-score equation and is clipped to the board, including vertical-line and off-board cases. A correct prediction produces no training update.

The TypeScript calculations were compared with scikit-learn on identical initialization and data: 90 training steps, zero weight difference and matching predictions on 100 unseen points. This validates the small prototype, not image recognition or the unfinished Spam SMS model.

## Why the workspace changed

The initial interface required scrolling between the board and parameters. It now keeps the board beside Weights, Examples, Test and Samjho tabs. Test predictions run again automatically when a feature or weight changes. Slider input is not disabled while waiting for a worker response. Phaser observes the real host dimensions and updates its parent bounds before rescaling, preventing a clipped/empty canvas after layout changes.

Desktop checks cover a 1366x768 screen; small screens use one page scroll. Mango sprites remain recognizable objects instead of becoming plain graph dots. Label rings show the teacher's answer.

## Teaching explanations and audio

Seven Roman Urdu sections explain features, prediction scores, the line, errors, updates, epochs and student testing. Live text uses actual worker events. It does not claim that weights changed when the error was zero.

The user initially supplied a voice reference, then allowed a natural alternative. HeyGen's ACTIVE public voice **Priti - Composed & Direct** generated one approximately 143.3-second recording. The original response and timing data are retained with the activity. Thirty clips were split using returned character timings; no extra speech generation was needed for each clip. The supplied reference was not cloned.

Samjho now plays the selected section's actual explanation audio, not the unrelated reference recording. During guided simulation, topic speech accompanies the demonstration and the real error selects the correct or wrong prediction explanation. Pause and playback speed also control this audio. Exact per-step numeric values are shown in the live text and before/after table; speaking every arbitrary numeric value smoothly remains unfinished. The draft numeric clip assembler is isolated under `experiments/audio/`.

Audio decoding, duration, playback progression and pause behavior are checked in browser tests. Pronunciation and pleasant delivery still need human listening review. No runtime HeyGen account or network call is required for bundled audio.

## Characters: prototype versus agreed direction

The current teacher is one intact photographic image with subtle motion. Earlier cut-and-paste limbs were rejected and removed from the active renderer. This is **not** the final Human Resource Machine-inspired character system.

The agreed future direction is cohesive, original stylized 2D characters with a proper rig and coordinated states: listen, walk, reach, pick, carry, place, explain and react. A visible instruction should trigger a complete action, while narration explains its purpose. Objects should follow the actual grip and release points. The character actions are scripted choreography; learning outcomes still come from the real model.

Before rebuilding chapters, validate one small end-to-end sample of that character system and teaching flow. Do not label the present image movement as completed human-like task animation.

## Remaining work

- Final visual and character system, then lessons developed one by one.
- Spam SMS main lesson, explicit training/testing lesson and unsupervised grouping.
- Topic, lesson and chapter quizzes with feedback and agreed gating.
- Full natural numeric speech synchronization, narration listening review and native Urdu checks.
- Remaining chapters, dataset/image-training modules, final project assessment and Windows/lab-PC verification.

## Committee questions

1. Are predictions prerecorded? No. The worker computes predictions and training updates from the current data and weights.
2. Is Lesson 3.1 complete? No. Only a mango activity prototype exists; the main Spam SMS lesson is planned.
3. Is the final character animation implemented? No. The current image renderer is an exploratory placeholder; the coherent rigged task system is a future design milestone.
