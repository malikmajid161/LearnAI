# Compact workspace and live teaching

- Desktop view keeps board, statistics and one selected control group in a single screen. Weights, Examples, Test and Samjho tabs replace stacked panels. The teacher guide opens only when requested. Small screens use one page scroll rather than several independently scrolling controls.
- Phaser observes the actual host rectangle and refreshes both parent bounds and display scaling. The host is positioned independently of the canvas's intrinsic dimensions, preventing the empty-board resize regression.
- Mangoes remain mango sprites on the board, with label rings. Marker positions still come from the actual feature values. Student predictions use a larger mango marker.
- Weight sliders handle input events without a busy-state lock. Changing either test feature or a weight automatically calls the worker's prediction API. The displayed score and worked formula use the prediction's own weight snapshot.
- Seven Roman Urdu lesson sections explain the entire perceptron prototype. Each live training event carries the old weights, target, previous score and features. A tested pure formatter reports the actual error and exact parameter deltas; it explicitly says no update occurred when the prediction was correct.
- Explain-each-step mode defaults on and provides 6.5 seconds for correct examples and 8.2 seconds for incorrect examples, with topic narration timed to its recorded clip. Turning it off restores 600 ms pacing. Both respect pause and speed, without delaying student input computation.
- Samjho plays generated Priti narration for the selected section. Guided simulation selects topic speech and correct/wrong phrases from real events. Exact numeric values remain visible in text; full numeric speech is unfinished. Original reference files remain archived as source material.

Checks during development: 1366x768 desktop fits in English and Urdu without page or control-panel scrolling; mobile Urdu has no horizontal overflow. A real worker weight response measured 37-74 ms on this development machine. The latest final check results are reported in the task response; no lab-PC or remote-CI claim is implied.

Committee question: Are the explanations scripted answers? No. Topic explanations are authored, while training explanations interpolate real worker events, including actual labels, error and before/after weights.
