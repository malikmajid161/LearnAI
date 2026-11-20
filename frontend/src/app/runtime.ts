import { createBus } from "../engine/bus";
import { Director } from "../engine/director";
import { createMandiGame } from "../engine/mandi-world";
import { createModelClient } from "../ai/client";
import { useLesson } from "./store";
import type { SceneScript, Language, Events } from "../engine/types";
import scriptData from "../../../content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/scenes.json";
export const script = scriptData as SceneScript;
export async function createRuntime(parent: HTMLElement) {
  const bus = createBus(),
    set = useLesson.getState().set;
  const unsubscribe: (() => void)[] = [];
  const on = <K extends keyof Events>(
    key: K,
    handler: (event: Events[K]) => void,
  ) => {
    bus.on(key, handler);
    unsubscribe.push(() => bus.off(key, handler));
  };
  on("model_state", (model) => set({ model }));
  on("weights_updated", (model) =>
    set({
      model,
      activeSample: model.sampleId,
      lastStep: model,
      updates: useLesson.getState().updates + 1,
    }),
  );
  on("dataset_changed", (dataset) =>
    set({ dataset: dataset.map((m) => ({ ...m })) }),
  );
  on("prediction", (prediction) => set({ prediction }));
  on("director_state", (director) => set({ director }));
  on("dialogue", (dialogue) => set({ dialogue }));
  on("controls", ({ enabled, snapshot }) =>
    set({ inspecting: enabled, snapshot }),
  );
  on("visual_ready", ({ graph }) => set({ graphReady: graph }));
  on("training_done", (trainingResult) => set({ trainingResult }));
  on("label", ({ key }) => set({ labelKey: key }));
  await Promise.all([
    document.fonts.load("16px Nunito"),
    document.fonts.load('16px "Noto Nastaliq Urdu"'),
  ]);
  const client = await createModelClient(bus),
    canvas = createMandiGame(parent, bus, script.dataset);
  const world = await canvas.ready,
    director = new Director(bus, client.model, world, script);
  await client.model.reset(script.seed, script.dataset);
  await world.spawn("characters", new AbortController().signal);
  await world.spawn("mangoes", new AbortController().signal);
  const runtime = {
    bus,
    model: client.model,
    world,
    director,
    setLanguage(language: Language) {
      bus.emit("language", language);
    },
    async start() {
      set({
        updates: 0,
        lastStep: null,
        trainingResult: null,
        prediction: null,
        inspecting: false,
      });
      await director.start();
    },
    dispose() {
      director.stop();
      unsubscribe.forEach((fn) => fn());
      bus.all.clear();
      client.dispose();
      canvas.game.destroy(true);
    },
  };
  return runtime;
}
export type Runtime = Awaited<ReturnType<typeof createRuntime>>;
