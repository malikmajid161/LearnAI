import { expect, test } from "vitest";
import { createPlayer, type Scene, type Strings } from "@learnai/player";
import { World } from "@learnai/stage/world";
import {
  LessonLab,
  type LabState,
} from "../src/features/chapter-01/visual-learning/lab";
import scene from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/scene.json";
import strings from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/strings.json";
import manifest from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/voice/manifest.json";

test("timeline reconstructs guided state in both directions without awarding skipped progress", () => {
  const world = new World(),
    lab = new LessonLab(),
    events: unknown[] = [];
  const player = createPlayer({
    scene: scene as Scene,
    strings: strings as Strings,
    lang: "en",
    stage: {
      setup: (s) => world.setup(s),
      snapshot: () => ({ world: world.snapshot(), lab: lab.snapshot() }),
      restore: (value) => {
        const s = value as { world: unknown; lab: LabState };
        world.restore(s.world);
        lab.restore(s.lab);
      },
      perform: (a) => {
        if (a.target === "lab")
          lab.action(a.name, a.args, world.snapshot().clock);
        else world.perform(a);
      },
      setTimeScale: (s) => world.setTimeScale(s),
      advance: (ms) => {
        world.tick(ms);
        lab.tick(world.snapshot().clock);
      },
    },
    audio: {
      play: () => {},
      pause: () => {},
      resume: () => {},
      stop: () => {},
      setRate: () => {},
      durationMs: (id) =>
        manifest.clips.find((c) => c.id === id)?.duration_ms ?? null,
    },
    widgets: { mount: () => ({ unmount: () => {} }) },
    progress: { emit: (e) => events.push(e) },
    context: { publish: () => {} },
    identity: {
      studentId: "test",
      pcId: "test",
      newId: () => "id",
      now: () => new Date().toISOString(),
    },
    log: () => {},
  });
  player.start();
  const target = scene.beats.findIndex((b) => b.widget.config.scene === 8);
  player.seek?.(target);
  expect(lab.snapshot().scene).toBe(8);
  expect(lab.snapshot().memory).toEqual([
    "metal",
    "plastic",
    "swivel",
    "mouse",
  ]);
  expect(lab.snapshot().model.examples.length).toBe(3);
  expect(player.getState().completedBeats).toEqual([]);
  const state = lab.snapshot();
  player.seek?.(0);
  expect(lab.snapshot().memory).toEqual([]);
  player.seek?.(target);
  expect(lab.snapshot()).toEqual(state);
  expect(events).toHaveLength(1);
  player.pause();
  player.seek?.(3);
  expect(player.getState().paused).toBe(true);
  player.seek?.(-1);
  expect(player.getState().beatIndex).toBe(3);
  player.destroy();
});
