# LearnAI — Chapter 3

A responsive, interactive learning chapter based on the supplied mandi drama script.

## Run locally

Serve the `dist` directory through an HTTP server, then open its localhost URL. Camera access requires localhost or HTTPS. For example: `python -m http.server 8000 --directory dist`.

## Included

- Twelve lesson scenes with English and Roman Urdu dialogue, optional browser speech narration, and illustrated mandi artwork.
- Actual two-feature perceptron updates with a live decision boundary, errors, rounds, and editable weights.
- Labeled examples, unseen prediction, basket labeling by drag or tap, a dataset-bias demonstration and repair.
- A 60-second labeling game evaluated on a separate test set and a decision-boundary activity.
- Local camera capture, MobileNet embeddings and an actually trained TensorFlow.js classifier, plus testing on new camera frames. Requires internet for initial model downloads and browser camera permission.
- Five-question quiz, local progress, and scores stored on this device.

## Scope and teaching notes

This is a functional web chapter, rather than the cinematic Phaser/Rive production described in the script. The illustration provides a consistent story setting; dialogue is shown as text with optional device speech. The transition from mangoes to dots is a graph view change. Color and size are teaching features and do not establish real fruit quality. Perceptron margins are displayed instead of fabricated probability scores. Camera scores are uncalibrated model outputs, and training accuracy is explicitly separated from unseen testing. Camera pictures and the trained image model are kept in the browser session; they are not uploaded or saved to a server. Progress is local to the device. Chapter 4 is not implemented.

## Validation

JavaScript syntax checked. Initial perceptron achieves 50% on the starter set and reaches 100% after training. Restricted dataset predicts the small yellow good mango as bad; adding four missing examples corrects that result while maintaining 100% label agreement. Bias repair was also verified through the browser interface. Physical camera training requires the user's camera and collected examples.
