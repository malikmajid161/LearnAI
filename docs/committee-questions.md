# Three defence questions

**1. How do you prove this lesson uses real AI rather than scripted animation?**

The scene script only contains actions and input examples. Predictions come from a Web Worker, and its weight events drive the line. We compare every one of 90 seed-42 training steps against scikit-learn with zero weight difference. Changing actual weights or labels changes predictions; those changes are covered by unit and UI tests.

**2. Why use a perceptron, and can it classify every dataset?**

A perceptron is a small linear classifier. Its two weights and bias can be visualized as a line, making features, errors and training understandable. It cannot perfectly separate non-linearly separable data. Training stops at a configurable epoch limit and reports remaining errors honestly.

**3. How does it remain interactive and offline on a low-spec lab computer?**

The computation runs in a worker; Phaser animates small local vector-derived textures. Fonts, art and code are bundled, and a production-build test detects external requests. Pause freezes the animation and training scheduler together. Local frame measurements target 60 fps, but Majid must verify performance and installation on the actual Intel i3, 4 GB Windows 10 lab PC.
