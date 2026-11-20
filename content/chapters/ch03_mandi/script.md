# Chapter 3 — Mandi prototype: Scenes 5–6

This Month 1 slice implements Watch and an initial Look Inside/What if. The rest of Chapter 3 remains on the roadmap. Labels in the dataset are teaching examples; no scene command stores a predicted answer or an accuracy target.

| Scene | Screen | Dialogue | Behind the scenes |
| --- | --- | --- | --- |
| 5 | Ali and Robo stand at a mango stall. Ten mangoes fly one by one into a color/size graph and become labeled dots. | Ali: “Each mango has a color, a size, and a label.” Urdu: “ہر آم کا ایک رنگ، سائز اور لیبل ہے۔” Narrator explains the axes. | `spawn`, `say`, `toGraph`, `showLabel`. Positions come from each mango's actual feature values. |
| 6 | Each example pulses. The decision boundary moves after real weight updates. Error meter and epoch counter update from the worker. Robo reacts to current errors. | Narrator: “A wrong prediction changes Robo's weights.” Urdu: “غلط پیش گوئی پر روبو اپنے وزن بدلتا ہے۔” Robo's successful line is selected only if training actually converges. | `train`, `react`, `branch`, `predict`, `enableControls`. Worker emits `weights_updated`, `epoch_end`, `prediction`, `training_done`. |

Learning objective: identify features, labels, training examples, epochs, and a learned linear boundary. Student and autopilot mutations go through the same model port. Color and size are intentionally simplified examples, not a scientifically valid test of mango ripeness.

Recorded audio is not declared for Month 1. Translated text is bundled. Audio asset commands are optional and must reference real files when added later. Native Urdu review is pending.
