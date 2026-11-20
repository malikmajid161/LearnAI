import { describe, it, expect, vi, afterEach } from "vitest";
import { Director } from "./director";
import { DirectorClock } from "./clock";
import { createBus } from "./bus";
import { ModelService } from "../ai/service";
import type { WorldPort, SceneScript, Mango } from "./types";
const dataset: Mango[] = [{ id: "m", color: 0.9, size: 0.9, label: 1 }];
function setup() {
  const bus = createBus(),
    model = new ModelService((event, payload) => bus.emit(event, payload));
  const world: WorldPort = {
    spawn: vi.fn(async () => {}),
    walk: vi.fn(async () => {}),
    toGraph: vi.fn(async () => {}),
    react: vi.fn(async () => {}),
    highlight: vi.fn(async () => {}),
    showLabel: vi.fn(async () => {}),
    snapshot: () => ({
      positions: { m: { x: 1, y: 2 } },
      graphVisible: true,
      reaction: "normal",
    }),
    setPaused: vi.fn(),
    setSpeed: vi.fn(),
    reset: vi.fn(),
  };
  const script: SceneScript = {
    chapter: "test",
    seed: 42,
    assets: {},
    dataset,
    scenes: [
      {
        id: "test",
        titleKey: "test",
        commands: [
          { type: "spawn", target: "characters" },
          { type: "train", maxEpochs: 10 },
        ],
      },
    ],
  };
  return {
    bus,
    model,
    world,
    director: new Director(bus, model, world, script),
  };
}
afterEach(() => vi.useRealTimers());
describe("Director and pacing", () => {
  it("does not advance a paused wait and supports speed changes", async () => {
    vi.useFakeTimers();
    const clock = new DirectorClock(),
      controller = new AbortController(),
      done = vi.fn();
    void clock.wait(600, controller.signal).then(done);
    await vi.advanceTimersByTimeAsync(160);
    clock.paused = true;
    await vi.advanceTimersByTimeAsync(1000);
    expect(done).not.toHaveBeenCalled();
    clock.paused = false;
    clock.speed = 2;
    await vi.advanceTimersByTimeAsync(240);
    expect(done).toHaveBeenCalledOnce();
  });
  it("aborts pending waits without leaking timers", async () => {
    vi.useFakeTimers();
    const clock = new DirectorClock(),
      controller = new AbortController(),
      wait = clock.wait(600, controller.signal);
    controller.abort();
    await expect(wait).rejects.toMatchObject({ name: "AbortError" });
    expect(vi.getTimerCount()).toBe(0);
  });
  it("calls actual model steps and finishes from convergence", async () => {
    vi.useFakeTimers();
    const { director, bus, world } = setup(),
      events: string[] = [];
    bus.on("training_done", (e) => events.push(e.reason));
    const run = director.start();
    await vi.runAllTimersAsync();
    await run;
    expect(world.spawn).toHaveBeenCalled();
    expect(events).toEqual(["converged"]);
  });
  it("pauses the world and snapshots without resetting the model", async () => {
    const { director, model, world, bus } = setup();
    await model.reset(42, dataset);
    const before = await model.state();
    const controls = vi.fn();
    bus.on("controls", controls);
    expect(director.whatIf().positions.m.x).toBe(1);
    expect(world.setPaused).toHaveBeenLastCalledWith(true);
    expect(await model.state()).toEqual(before);
    expect(controls).toHaveBeenCalled();
    director.resume();
    expect(world.setPaused).toHaveBeenLastCalledWith(false);
  });
  it("validates speed limits", () => {
    const { director } = setup();
    expect(() => director.setSpeed(0)).toThrow();
    expect(() => director.setSpeed(3)).toThrow();
    director.setSpeed(0.5);
    expect(director.clock.speed).toBe(0.5);
  });
  it("waitFor removes event handlers on abort", async () => {
    const { director, bus } = setup(),
      controller = new AbortController();
    const wait = director.execute(
      { type: "waitFor", event: "answer" },
      controller.signal,
    );
    await Promise.resolve();
    controller.abort();
    await expect(wait).rejects.toMatchObject({ name: "AbortError" });
    expect(bus.all.get("answer")?.length ?? 0).toBe(0);
  });
  it("takes the branch from actual errors", async () => {
    vi.useFakeTimers();
    const { director, bus, model } = setup();
    await model.reset(42, dataset);
    const said: string[] = [];
    bus.on("dialogue", (d) => said.push(d.key));
    const training = director.train(10);
    await vi.runAllTimersAsync();
    await training;
    await director.execute({
      type: "branch",
      when: "hasErrors",
      then: [{ type: "say", character: "N", key: "error", durationMs: 0 }],
      otherwise: [
        { type: "say", character: "N", key: "success", durationMs: 0 },
      ],
    });
    expect(said).toEqual(["success"]);
  });
});
