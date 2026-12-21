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
test("the complete human-first lesson computes predictions and arithmetic then finishes", () => {
  const world = new World(),
    lab = new LessonLab(),
    phases: number[] = [],
    reactions: string[] = [];
  let ids = 0;
  const duration = (id: string) =>
    manifest.clips.find((c) => c.id === id)?.duration_ms ?? null;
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
      setTimeScale: (s) => world.setTimeScale(s),
      perform: (a) => {
        if (a.target === "lab") {
          lab.action(a.name, a.args, world.snapshot().clock);
          if (a.name === "scene") phases.push(lab.snapshot().scene);
        } else world.perform(a);
      },
    },
    widgets: {
      mount(request) {
        const before = lab.snapshot().model.tests;
        let done = false;
        const off = lab.subscribe(() => {
          const s = lab.snapshot();
          if (
            request.props.config.completeOnTest &&
            !done &&
            s.model.tests > before &&
            s.model.prediction
          ) {
            done = true;
            request.onComplete({
              score: 1,
              attempts: 1,
              details: {},
              outcomeId: s.model.prediction.label,
            });
          }
        });
        return { unmount: off };
      },
    },
    audio: {
      play() {},
      pause() {},
      resume() {},
      stop() {},
      setRate() {},
      durationMs: (id) => duration(id),
      playReaction: (id) => {
        reactions.push(id);
        return duration(id);
      },
    },
    progress: { emit() {} },
    context: { publish() {} },
    identity: {
      studentId: "local",
      pcId: "local",
      newId: () => String(++ids),
      now: () => new Date(0).toISOString(),
    },
    log() {},
  });
  player.start();
  for (
    let elapsed = 0;
    elapsed < 480000 && !player.getState().finished;
    elapsed += 16
  ) {
    if (player.getState().phase !== "waiting") {
      world.tick(16);
      lab.tick(world.snapshot().clock);
    }
    const visible = world.snapshot().actors.filter((a) => !a.hidden);
    for (let i = 0; i < visible.length; i++)
      for (let j = i + 1; j < visible.length; j++) {
        expect(
          Math.abs(visible[i].at.x - visible[j].at.x),
          `characters overlap: ${player.getState().beatId}`,
        ).toBeGreaterThan(7);
      }
    player.tick(16);
  }
  expect(player.getState().finished).toBe(true);
  expect(phases).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  expect(lab.snapshot().memory).toEqual([
    "metal",
    "plastic",
    "swivel",
    "mouse",
  ]);
  expect(lab.snapshot().tests.map((t) => t.label)).toEqual([
    "usb",
    "usb",
    "unknown",
  ]);
  expect(reactions).toEqual([
    "reaction.usb",
    "reaction.usb",
    "reaction.unknown",
  ]);
  expect(lab.snapshot().history.map((c) => c.kind)).toEqual([
    "small",
    "columns",
    "list",
  ]);
  const end = lab.snapshot();
  player.back();
  player.repeat();
  expect(lab.snapshot().model.examples).toEqual(end.model.examples);
  player.destroy();
}, 15000);
