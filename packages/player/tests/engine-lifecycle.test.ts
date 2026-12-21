import { expect, test } from "vitest";
import {
  createPlayer,
  type Scene,
  type Strings,
  type WidgetRequest,
  type ProgressEvent,
  type Defect,
  type AudioPort,
} from "../src/index";
import demoScene from "../fixtures/demo-lesson/scene.json";
import demoStrings from "../fixtures/demo-lesson/strings.json";

function activity(
  onMount?: (request: WidgetRequest, number: number) => void,
  audioOverrides: Partial<AudioPort> = {},
) {
  const scene = structuredClone(demoScene) as Scene;
  scene.beats = [scene.beats[3]];
  const mounts: WidgetRequest[] = [],
    events: ProgressEvent[] = [],
    defects: Defect[] = [];
  let id = 0,
    unmounts = 0;
  const player = createPlayer({
    scene,
    strings: demoStrings as Strings,
    lang: "en",
    stage: {
      setup() {},
      snapshot: () => ({}),
      restore() {},
      perform() {},
      setTimeScale() {},
    },
    widgets: {
      mount(request) {
        mounts.push(request);
        onMount?.(request, mounts.length);
        return {
          unmount() {
            unmounts += 1;
          },
        };
      },
    },
    audio: {
      play() {},
      pause() {},
      resume() {},
      stop() {},
      setRate() {},
      durationMs: () => null,
      ...audioOverrides,
    },
    identity: {
      studentId: "test",
      pcId: "test",
      newId: () => `00000000-0000-4000-8000-${String(++id).padStart(12, "0")}`,
      now: () => "2026-11-21T00:00:00Z",
    },
    progress: { emit: (event) => events.push(event) },
    context: { publish() {} },
    log: (defect) => defects.push(defect),
  });
  return { player, mounts, events, defects, unmounts: () => unmounts };
}

test("computed reactions wait for their spoken clip before completing", () => {
  const spoken: string[] = [];
  const h = activity(undefined, {
    playReaction(key) {
      spoken.push(key);
      return 12000;
    },
  });
  h.player.start();
  h.player.tick(10000);
  expect(spoken).toEqual([]);
  h.mounts[0].onComplete({
    score: 0,
    attempts: 1,
    details: {},
    outcomeId: "correct",
  });
  expect(spoken).toHaveLength(1);
  h.player.tick(11999);
  expect(h.player.getState().finished).toBe(false);
  h.player.tick(1);
  expect(h.player.getState().finished).toBe(true);
});

test("a synchronous retry completion still disposes the returned widget handle", () => {
  const h = activity((request, number) => {
    if (number === 1) request.onError(new Error("mount failed"));
    else request.onComplete({ score: 1, attempts: 1, details: {} });
  });
  h.player.start();
  h.player.tick(10000);
  h.player.retryWidget();
  expect(h.player.getState().finished).toBe(true);
  expect(h.unmounts()).toBe(2);
  h.player.destroy();
  expect(h.unmounts()).toBe(2);
});

test("a result while paused is accepted but its reaction waits until resume", () => {
  const h = activity();
  h.player.start();
  h.player.tick(10000);
  h.player.pause();
  h.mounts[0].onComplete({
    score: 1,
    attempts: 1,
    details: {},
    outcomeId: "correct",
  });
  expect(
    h.events.filter((event) => event.type === "activity_completed"),
  ).toHaveLength(1);
  expect(h.player.getState().phase).toBe("waiting");
  h.player.tick(10000);
  expect(h.player.getState().finished).toBe(false);
  h.player.resume();
  expect(h.player.getState().caption).toContain("100%");
  h.player.tick(10000);
  expect(h.player.getState().finished).toBe(true);
});

test("widget state is not aliased with the host or the state consumer", () => {
  const h = activity();
  h.player.start();
  const input = { nested: { picks: ["a"] } };
  h.mounts[0].onChange(input);
  input.nested.picks.push("b");
  const snapshot = h.player.getState();
  (snapshot.widgetState?.nested as { picks: string[] }).picks.push("c");
  expect(h.player.getState().widgetState).toEqual({ nested: { picks: ["a"] } });
});

test("non-finite scores and non-plain details never produce progress results", () => {
  const h = activity();
  h.player.start();
  h.player.tick(10000);
  for (const score of [NaN, Infinity, -Infinity])
    h.mounts[0].onComplete({ score, attempts: 1, details: {} });
  h.mounts[0].onComplete({ score: 1, attempts: 1, details: new Map() });
  expect(
    h.defects.filter((defect) => defect.code === "bad_widget_result"),
  ).toHaveLength(4);
  expect(
    h.events.filter((event) => event.type === "activity_completed"),
  ).toHaveLength(0);
  expect(h.player.getState().phase).toBe("waiting");
});
