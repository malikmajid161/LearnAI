# Director command contract

Every command is asynchronous and finishes when its action ends. Commands are discriminated TypeScript unions and validated by `content/scenes.schema.json` in CI. Nested branches use the same schema.

| Command | Required data | Behavior |
| --- | --- | --- |
| say | character, key, durationMs | Emit translated dialogue, wait in pausable scene time. Optional recorded-audio references are validated by the content checker; playing recorded narration belongs to the subsequent audio task. |
| walk | target, x, y, durationMs | Tween a character/object to scene coordinates, with animated puppet limbs. |
| spawn | target: characters or mangoes | Instantiate layered puppets or dataset-backed mango sprites. |
| toGraph | ids, durationMs | Fly each mango to its actual feature position and replace it with a dot. |
| train | maxEpochs | Dispatch actual worker steps and emit error/round events. Stop when an epoch has no updates or the limit is reached. |
| predict | sample: id, color, size | Call the real model. **No answer field is accepted.** |
| react | target: robo, source | Derive reaction from the latest real prediction margin or training errors. |
| highlight | target, durationMs | Pulse an existing object. |
| showLabel | target, key | Emit a bilingual explanatory label displayed by the React UI. |
| enableControls | enabled | Give or remove student edit controls. |
| waitFor | event: answer | Wait for the answer event; unsubscribe correctly on cancellation. |
| branch | when: hasErrors, then, otherwise | Select a command branch from the actual model's current error state. |

Controls: pause, resume, 0.5–2× speed, restart, replay previous step, and What if. Cancellation uses AbortController and removes timers, tweens and listeners. A new run never reuses a cancelled signal.

The model port returns numeric results and also emits `weights_updated`, `prediction`, `epoch_end`, and `training_done`. `model_state` and `dataset_changed` are synchronization events. `visual_ready` indicates when dot transformation has completed; editing feature positions is enabled after that point.
