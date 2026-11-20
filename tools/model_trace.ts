/** Run the SAME TypeScript model that the worker uses, exporting a reproducible trace. */
import { readFileSync } from "node:fs";
import { Perceptron } from "../frontend/src/ai/perceptron";
import type { SceneScript } from "../frontend/src/engine/types";
const script = JSON.parse(
  readFileSync(
    new URL(
      "../content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/scenes.json",
      import.meta.url,
    ),
    "utf8",
  ),
) as SceneScript;
const model = new Perceptron(script.seed, script.dataset),
  initial = model.state(),
  trace = [];
for (let epoch = 1; epoch <= 100; epoch++) {
  let errors = 0;
  for (let index = 0; index < script.dataset.length; index++) {
    const update = model.trainStep(index);
    errors += Math.abs(update.error);
    trace.push({ epoch, index, ...update });
  }
  model.endEpoch(epoch);
  if (!errors) break;
}
const holdout = Array.from({ length: 100 }, (_, i) => {
  const color = (((i * 29 + 7) % 97) + 1) / 100,
    size = (((i * 43 + 19) % 97) + 1) / 100;
  return model.predict({ id: `test${i}`, color, size });
});
console.log(
  JSON.stringify({
    seed: script.seed,
    data: script.dataset,
    initial,
    trace,
    final: model.state(),
    holdout,
  }),
);
