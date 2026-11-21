// Acceptance tests for P1-player-01 (the headless player engine).
// Written by the Planner. The Builder must not edit this file (AGENTS.md section 6).
// Every test follows a rule in plans/P1-player-01.spec.md section 4.
import { afterAll, describe, expect, test, vi } from "vitest";
import { writeFileSync } from "node:fs";
import { ALL_CONTEXTS, ALL_EVENTS, SCENE, STRINGS, beatMs, build, good, narr, readyMs, tick, timer, toBeat, types } from "./harness";
import type { H } from "./harness";

/* eslint-disable @typescript-eslint/no-explicit-any */
describe("start and beat lifecycle", () => {
  test("start emits lesson_started once, enters beat 1.1.1, sets the stage, publishes context", () => {
    const h = build();
    expect(h.player.getState().phase).toBe("pending");
    h.player.start();
    h.player.start();
    expect(types(h)).toEqual(["lesson_started"]);
    expect(h.events[0].data).toEqual({ lesson: "1.1" });
    expect(h.phases.slice(0, 2)).toEqual(["1.1.1:entering", "1.1.1:playing"]);
    const s = h.player.getState();
    expect(s).toMatchObject({ lessonId: "1.1", beatIndex: 0, beatId: "1.1.1", beatCount: 5, phase: "playing", clockMs: 0, paused: false, speed: 1, lang: "en", finished: false, widgetError: false });
    expect(s.beatIds).toEqual(["1.1.1", "1.1.2", "1.1.3", "1.1.4", "1.1.5"]);
    expect(s.caption).toBe(STRINGS.strings["1.1.1.n"].en);
    const setups = h.calls.filter((c) => c[0] === "setup");
    expect(setups).toHaveLength(1);
    expect(setups[0][1]).toEqual(SCENE.beats[0].animation.start);
    expect(h.contexts.at(-1)).toEqual({ schema_version: 1, chapter: 1, lesson: "1.1", beat: "1.1.1", widgetState: null });
  });

  test("before start nothing runs: tick, next, back, performAction do nothing", () => {
    const h = build();
    h.player.tick(5000);
    h.player.next();
    h.player.back();
    h.player.repeat();
    h.player.performAction("teacher", "walk");
    expect(h.calls).toEqual([]);
    expect(h.events).toEqual([]);
    expect(h.player.getState().phase).toBe("pending");
  });

  test("scripted actions fire once, in order, at their time, through stage.perform", () => {
    const h = build();
    h.player.start();
    tick(h, 499);
    expect(h.performs).toEqual([]);
    tick(h, 1);
    expect(h.performs).toEqual([{ target: "teacher", kind: "move", name: "walk", args: {} }]);
    tick(h, 999);
    expect(h.performs).toHaveLength(1);
    tick(h, 1);
    expect(h.performs.map((a) => a.name)).toEqual(["walk", "reach"]);
    tick(h, 1000);
    expect(h.performs.map((a) => [a.target, a.kind, a.name])).toEqual([
      ["teacher", "move", "walk"],
      ["teacher", "move", "reach"],
      ["apple", "act", "highlight"],
    ]);
    tick(h, 1);
    expect(h.performs).toHaveLength(3);
  });

  test("a timer beat ends at max(narration, last action) + advance.ms, emits beat_completed, then the next beat enters", () => {
    const h = build();
    h.player.start();
    const total = beatMs(0);
    expect(total).toBe(Math.max(narr("1.1.1.n"), 2500) + 500);
    tick(h, total - 1);
    expect(h.player.getState().beatId).toBe("1.1.1");
    expect(types(h)).toEqual(["lesson_started"]);
    tick(h, 1);
    expect(h.player.getState()).toMatchObject({ beatId: "1.1.2", phase: "playing", clockMs: 0 });
    expect(h.events[1]).toMatchObject({ type: "beat_completed", data: { lesson: "1.1", beat: "1.1.1" } });
    expect(h.phases.slice(h.phases.indexOf("1.1.1:playing"))).toEqual(
      expect.arrayContaining(["1.1.1:done", "1.1.2:entering", "1.1.2:playing"]),
    );
    const order = h.phases.filter((p) => p.startsWith("1.1.1:done") || p.startsWith("1.1.2:"));
    expect(order.slice(0, 3)).toEqual(["1.1.1:done", "1.1.2:entering", "1.1.2:playing"]);
  });

  test("one tick never advances more than one beat", () => {
    const h = build();
    h.player.start();
    tick(h, 1_000_000);
    expect(h.player.getState().beatId).toBe("1.1.2");
    expect(types(h)).toEqual(["lesson_started", "beat_completed"]);
  });

  test("tick ignores zero, negative and non-finite values", () => {
    const h = build();
    h.player.start();
    for (const d of [0, -5, NaN, Infinity]) tick(h, d);
    expect(h.player.getState().clockMs).toBe(0);
  });

  test("narration uses the audio length when the scene names an audio file and the port knows it", () => {
    const scene = structuredClone(SCENE);
    scene.beats[1].narration.audio = { en: "1.1.2.mp3" };
    const h = build({ scene, durationMs: (b, l) => (b === "1.1.2" && l === "en" ? 5000 : null) });
    h.player.start();
    toBeat(h, 1);
    expect(h.calls).toContainEqual(["audio.play", "1.1.2", "en"]);
    tick(h, 5000 + 500 - 1);
    expect(h.player.getState().beatId).toBe("1.1.2");
    tick(h, 1);
    expect(h.player.getState().beatId).toBe("1.1.3");
    expect(h.defects.filter((d) => d.code === "audio_missing" && d.beatId === "1.1.2")).toEqual([]);
  });

  test("missing audio: captions run on a timer, the lesson continues, a defect is logged", () => {
    const scene = structuredClone(SCENE);
    scene.beats[0].narration.audio = { en: "1.1.1.mp3" };
    const h = build({ scene, durationMs: () => null });
    h.player.start();
    expect(h.defects.some((d) => d.code === "audio_missing" && d.beatId === "1.1.1")).toBe(true);
    tick(h, beatMs(0));
    expect(h.player.getState().beatId).toBe("1.1.2");
    const h2 = build();
    h2.player.start();
    expect(h2.defects.some((d) => d.code === "audio_missing")).toBe(true);
    expect(h2.calls.some((c) => c[0] === "audio.play")).toBe(false);
  });
});

describe("controls", () => {
  test("pause stops the clock, stage time and audio; resume restarts them; repeated calls change nothing", () => {
    const h = build();
    h.player.start();
    tick(h, 100);
    h.player.pause();
    h.player.pause();
    expect(h.calls.filter((c) => c[0] === "scale" && c[1] === 0)).toHaveLength(1);
    expect(h.calls.filter((c) => c[0] === "audio.pause")).toHaveLength(1);
    expect(h.player.getState().paused).toBe(true);
    tick(h, 100000);
    expect(h.player.getState().clockMs).toBe(100);
    expect(h.performs).toEqual([]);
    h.player.resume();
    h.player.resume();
    expect(h.calls.filter((c) => c[0] === "scale" && c[1] === 1)).toHaveLength(1);
    expect(h.calls.filter((c) => c[0] === "audio.resume")).toHaveLength(1);
    tick(h, 400);
    expect(h.performs.map((a) => a.name)).toEqual(["walk"]);
  });

  test("speed multiplies the clock and is told to the stage and the audio; a bad speed is ignored and logged", () => {
    const h = build();
    h.player.start();
    h.player.setSpeed(2);
    expect(h.calls).toContainEqual(["scale", 2]);
    expect(h.calls).toContainEqual(["audio.rate", 2]);
    tick(h, 1000);
    expect(h.player.getState().clockMs).toBe(2000);
    h.player.setSpeed(3 as any);
    expect(h.player.getState().speed).toBe(2);
    expect(h.defects.some((d) => d.code === "bad_speed")).toBe(true);
    h.player.pause();
    h.player.setSpeed(0.5);
    expect(h.calls.filter((c) => c[0] === "scale").at(-1)).toEqual(["scale", 0]);
    h.player.resume();
    expect(h.calls.filter((c) => c[0] === "scale").at(-1)).toEqual(["scale", 0.5]);
  });

  test("back, repeat and next restore the stage snapshot taken when the beat was first entered, and never repeat a progress event", () => {
    const h = build();
    h.player.start();
    toBeat(h, 2);
    const before = h.events.length;
    expect(types(h)).toEqual(["lesson_started", "beat_completed", "beat_completed"]);
    const snapshotsTaken = h.calls.filter((c) => c[0] === "setup").length; // setup calls so far
    expect(snapshotsTaken).toBe(3);
    h.player.back();
    expect(h.player.getState()).toMatchObject({ beatId: "1.1.2", phase: "playing", clockMs: 0 });
    expect(h.calls.filter((c) => c[0] === "restore").at(-1)).toEqual(["restore", { snap: 2 }]);
    h.player.repeat();
    expect(h.calls.filter((c) => c[0] === "restore").at(-1)).toEqual(["restore", { snap: 2 }]);
    expect(h.player.getState().clockMs).toBe(0);
    expect(h.player.getState().canNext).toBe(true);
    h.player.next();
    expect(h.player.getState().beatId).toBe("1.1.3");
    expect(h.calls.filter((c) => c[0] === "restore").at(-1)).toEqual(["restore", { snap: 3 }]);
    expect(h.player.getState().canNext).toBe(false);
    h.player.next();
    expect(h.player.getState().beatId).toBe("1.1.3");
    expect(h.events).toHaveLength(before);
    h.player.back();
    h.player.back();
    h.player.back();
    expect(h.player.getState().beatId).toBe("1.1.1");
    expect(h.player.getState().beatIndex).toBe(0);
  });

  test("a beat that is played again after back does not emit beat_completed a second time", () => {
    const h = build();
    h.player.start();
    toBeat(h, 1);
    h.player.back();
    expect(h.player.getState().beatId).toBe("1.1.1");
    tick(h, beatMs(0));
    expect(h.player.getState().beatId).toBe("1.1.2");
    const done = h.events.filter((e) => e.type === "beat_completed").map((e) => e.data.beat);
    expect(done).toEqual(["1.1.1"]);
  });

  test("back replays the scripted actions of the beat again", () => {
    const h = build();
    h.player.start();
    toBeat(h, 1);
    const n = h.performs.length;
    h.player.repeat();
    tick(h, 1);
    expect(h.performs.length).toBe(n + 1);
    expect(h.performs.at(-1)).toMatchObject({ target: "student", name: "listen" });
  });

  test("language switch keeps the beat, clock, stage actions and widget state; re-resolves captions; restarts narration", () => {
    const h = build();
    h.player.start();
    tick(h, 2000);
    const performed = h.performs.length;
    h.player.setLang("ur");
    const s = h.player.getState();
    expect(s.lang).toBe("ur");
    expect(s.caption).toBe(STRINGS.strings["1.1.1.n"].ur);
    expect(s.clockMs).toBe(2000);
    expect(s.beatId).toBe("1.1.1");
    expect(h.performs).toHaveLength(performed);
    expect(h.calls.filter((c) => c[0] === "setup")).toHaveLength(1);
    // the narration restarted at clock 2000, so the beat now ends later than before
    const newEnd = Math.max(2000 + narr("1.1.1.n", "ur"), 2500) + 500;
    expect(newEnd).toBeGreaterThan(beatMs(0));
    tick(h, newEnd - 2000 - 1);
    expect(h.player.getState().beatId).toBe("1.1.1");
    tick(h, 1);
    expect(h.player.getState().beatId).toBe("1.1.2");
    h.player.setLang("ur");
    h.player.setLang("fr" as any);
    expect(h.player.getState().lang).toBe("ur");
  });

  test("language switch restarts audio in the new language only when the scene names that file", () => {
    const scene = structuredClone(SCENE);
    scene.beats[0].narration.audio = { en: "1.1.1.mp3", ur: "1.1.1.mp3" };
    const h = build({ scene, durationMs: () => 4000 });
    h.player.start();
    expect(h.calls).toContainEqual(["audio.play", "1.1.1", "en"]);
    h.player.setLang("ur");
    const enIdx = h.calls.findIndex((c) => c[0] === "audio.play" && c[2] === "en");
    const urIdx = h.calls.findIndex((c) => c[0] === "audio.play" && c[2] === "ur");
    expect(urIdx).toBeGreaterThan(enIdx);
    expect(h.calls.slice(enIdx, urIdx).some((c) => c[0] === "audio.stop")).toBe(true);
  });

  test("a string missing in the chosen language falls back to English and logs a defect", () => {
    const strings = structuredClone(STRINGS);
    delete strings.strings["1.1.2.n"].ur;
    const h = build({ strings, lang: "ur" });
    h.player.start();
    toBeat(h, 1);
    expect(h.player.getState().caption).toBe(STRINGS.strings["1.1.2.n"].en);
    expect(h.defects.some((d) => d.code === "string_missing")).toBe(true);
  });
});

describe("widget beat", () => {
  function atActivity(h: H) {
    h.player.start();
    toBeat(h, 3);
  }

  test("the widget is mounted when the beat is entered, with lang, initialState and config; the clock stops in waiting", () => {
    const h = build();
    h.player.start();
    toBeat(h, 2);
    expect(h.mounts).toHaveLength(0);
    toBeat(h, 3);
    expect(h.mounts).toHaveLength(1);
    expect(h.mounts[0].req).toMatchObject({ beatId: "1.1.4", name: "demo-choice", props: { lang: "en", initialState: {}, config: { correct: "a" } } });
    expect(h.mounts[0].req.props).toEqual({ lang: "en", initialState: {}, config: { correct: "a" } });
    expect(typeof h.mounts[0].req.onChange).toBe("function");
    expect(typeof h.mounts[0].req.onComplete).toBe("function");
    expect(typeof h.mounts[0].req.onError).toBe("function");
    tick(h, readyMs(3) - 1);
    expect(h.player.getState().phase).toBe("playing");
    tick(h, 1);
    expect(h.player.getState().phase).toBe("waiting");
    const clock = h.player.getState().clockMs;
    tick(h, 99999);
    expect(h.player.getState()).toMatchObject({ phase: "waiting", clockMs: clock, beatId: "1.1.4" });
  });

  test("a valid result emits activity_completed, speaks the reaction with real numbers, then the beat is done", () => {
    const h = build();
    atActivity(h);
    tick(h, readyMs(3));
    h.mounts[0].req.onComplete({ score: 0.5, attempts: 2, details: { score: 0.5, attempts: 2 }, outcomeId: "wrong" });
    expect(h.events.at(-1)).toMatchObject({ type: "activity_completed", data: { lesson: "1.1", beat: "1.1.4", score: 0.5, attempts: 2 } });
    const s = h.player.getState();
    expect(s.phase).toBe("playing");
    expect(s.caption).toBe("Not this time. Your score is 50%.");
    const len = timer(s.caption!);
    tick(h, len - 1);
    expect(h.player.getState().beatId).toBe("1.1.4");
    expect(h.events.some((e) => e.type === "beat_completed" && e.data.beat === "1.1.4")).toBe(false);
    tick(h, 1);
    expect(h.player.getState()).toMatchObject({ beatId: "1.1.5", phase: "playing" });
    expect(h.events.filter((e) => e.type === "beat_completed").map((e) => e.data.beat)).toEqual(["1.1.1", "1.1.2", "1.1.3", "1.1.4"]);
    expect(h.mounts[0].unmounted).toBe(true);
  });

  test("the correct outcome speaks its own line; the Urdu line is used when the language is Urdu", () => {
    const h = build({ lang: "ur" });
    atActivity(h);
    tick(h, readyMs(3));
    h.mounts[0].req.onComplete(good("correct", 1));
    expect(h.player.getState().caption).toBe("Durust. Aap ka score 100% hai, 1 koshish ke baad.");
  });

  test("a result with no matching reaction line ends the beat at once", () => {
    const h = build();
    atActivity(h);
    tick(h, readyMs(3));
    h.mounts[0].req.onComplete(good("something_else", 1));
    expect(h.player.getState().beatId).toBe("1.1.5");
    h.mounts[0].req.onComplete(good("correct", 1));
    const h2 = build();
    atActivity(h2);
    tick(h2, readyMs(3));
    h2.mounts[0].req.onComplete({ score: 1, attempts: 1, details: {} });
    expect(h2.player.getState().beatId).toBe("1.1.5");
  });

  test("invalid results are ignored and logged: the beat keeps waiting and nothing is emitted", () => {
    const h = build();
    atActivity(h);
    tick(h, readyMs(3));
    const bad = [
      { score: 1.5, attempts: 1, details: {} },
      { score: -0.1, attempts: 1, details: {} },
      { score: 0.5, attempts: 0, details: {} },
      { score: 0.5, attempts: 1.5, details: {} },
      { score: 0.5, attempts: 1 },
      { score: 0.5, attempts: 1, details: [] },
      { score: 0.5, attempts: 1, details: {}, outcomeId: "Bad Id" },
      { score: "1", attempts: 1, details: {} },
      null,
    ];
    for (const r of bad) h.mounts[0].req.onComplete(r);
    expect(h.defects.filter((d) => d.code === "bad_widget_result")).toHaveLength(bad.length);
    expect(h.events.some((e) => e.type === "activity_completed")).toBe(false);
    expect(h.player.getState()).toMatchObject({ phase: "waiting", beatId: "1.1.4" });
    h.mounts[0].req.onComplete(good());
    expect(h.events.filter((e) => e.type === "activity_completed")).toHaveLength(1);
  });

  test("a second valid result for the same beat entry is ignored", () => {
    const h = build();
    atActivity(h);
    tick(h, readyMs(3));
    h.mounts[0].req.onComplete(good("wrong", 0.25));
    h.mounts[0].req.onComplete(good("correct", 1));
    expect(h.events.filter((e) => e.type === "activity_completed")).toHaveLength(1);
    expect(h.player.getState().caption).toBe("Not this time. Your score is 25%.");
  });

  test("a result that arrives while the beat is still playing is accepted now and its reaction waits for the end of the narration", () => {
    const h = build();
    atActivity(h);
    tick(h, 1000);
    const narration = STRINGS.strings["1.1.4.n"].en;
    h.mounts[0].req.onComplete(good("correct", 1));
    expect(h.events.at(-1)).toMatchObject({ type: "activity_completed" });
    expect(h.player.getState().caption).toBe(narration);
    tick(h, readyMs(3) - 1000);
    expect(h.player.getState()).toMatchObject({ phase: "playing", beatId: "1.1.4" });
    expect(h.player.getState().caption).toMatch(/^Correct\./);
  });

  test("a placeholder is filled only from the widget result: percent, int, fixed1, fixed2; never shown raw", () => {
    const strings = structuredClone(STRINGS);
    strings.strings["1.1.4.r_correct"] = { en: "{{a:percent}}|{{b:int}}|{{c:fixed1}}|{{d:fixed2}}" };
    const h = build({ strings });
    atActivity(h);
    tick(h, readyMs(3));
    h.mounts[0].req.onComplete({ score: 1, attempts: 1, details: { a: 0.256, b: 2.6, c: 3.14159, d: 1.239 }, outcomeId: "correct" });
    expect(h.player.getState().caption).toBe("26%|3|3.1|1.24");
  });

  test("a missing or non-numeric detail shows ? and logs a defect, never the raw placeholder", () => {
    const h = build();
    atActivity(h);
    tick(h, readyMs(3));
    h.mounts[0].req.onComplete({ score: 1, attempts: 1, details: { score: 1, attempts: "one" }, outcomeId: "correct" });
    const caption = h.player.getState().caption!;
    expect(caption).toBe("Correct. Your score is 100% after ? try.");
    expect(caption).not.toContain("{{");
    expect(h.defects.some((d) => d.code === "missing_placeholder")).toBe(true);
  });

  test("onChange updates widgetState and republishes the lesson context; the next beat starts with null", () => {
    const h = build();
    atActivity(h);
    h.mounts[0].req.onChange({ picked: "b" });
    expect(h.player.getState().widgetState).toEqual({ picked: "b" });
    expect(h.contexts.at(-1)).toEqual({ schema_version: 1, chapter: 1, lesson: "1.1", beat: "1.1.4", widgetState: { picked: "b" } });
    tick(h, readyMs(3));
    h.mounts[0].req.onComplete(good("correct", 1));
    tick(h, 99999);
    expect(h.player.getState().beatId).toBe("1.1.5");
    expect(h.player.getState().widgetState).toBeNull();
    expect(h.contexts.at(-1)).toMatchObject({ beat: "1.1.5", widgetState: null });
  });

  test("a widget error is isolated: a flag is set, a defect is logged, the lesson is not stopped, retry mounts it again", () => {
    const h = build();
    atActivity(h);
    h.mounts[0].req.onError(new Error("boom"));
    expect(h.player.getState().widgetError).toBe(true);
    expect(h.defects.some((d) => d.code === "widget_error")).toBe(true);
    h.player.retryWidget();
    expect(h.player.getState().widgetError).toBe(false);
    expect(h.mounts).toHaveLength(2);
    expect(h.mounts[0].unmounted).toBe(true);
    expect(h.mounts[1].req.props).toEqual(h.mounts[0].req.props);
    h.mounts[0].req.onComplete(good());
    expect(h.events.some((e) => e.type === "activity_completed")).toBe(false);
    tick(h, readyMs(3));
    h.mounts[1].req.onComplete(good());
    expect(h.events.some((e) => e.type === "activity_completed")).toBe(true);
    h.player.retryWidget();
    expect(h.mounts).toHaveLength(2);
  });

  test("repeat of the activity beat unmounts the old widget, mounts a fresh one with the starting state, clears error and old result", () => {
    const h = build();
    atActivity(h);
    h.mounts[0].req.onChange({ picked: "b" });
    h.mounts[0].req.onError(new Error("x"));
    h.player.repeat();
    expect(h.mounts).toHaveLength(2);
    expect(h.mounts[0].unmounted).toBe(true);
    expect(h.player.getState()).toMatchObject({ widgetState: null, widgetError: false, clockMs: 0, phase: "playing" });
    h.mounts[0].req.onChange({ stale: true });
    expect(h.player.getState().widgetState).toBeNull();
  });

  test("a language switch tells the mounted widget and keeps its state", () => {
    const h = build();
    atActivity(h);
    h.mounts[0].req.onChange({ picked: "b" });
    h.player.setLang("ur");
    expect(h.mounts[0].langs).toEqual(["ur"]);
    expect(h.mounts).toHaveLength(1);
    expect(h.player.getState().widgetState).toEqual({ picked: "b" });
  });
});

describe("end of the lesson", () => {
  function playAll(h: H) {
    h.player.start();
    toBeat(h, 3);
    tick(h, readyMs(3));
    h.mounts[0].req.onComplete(good("correct", 1));
    tick(h, 99999);
    tick(h, beatMs(4));
  }
  test("after the last beat: beat_completed for all five beats in order, finished, widgets unmounted, audio stopped, ticks ignored", () => {
    const h = build();
    playAll(h);
    expect(h.player.getState()).toMatchObject({ finished: true, phase: "done", beatId: "1.1.5" });
    expect(h.events.filter((e) => e.type === "beat_completed").map((e) => e.data.beat)).toEqual(["1.1.1", "1.1.2", "1.1.3", "1.1.4", "1.1.5"]);
    expect(types(h).filter((t) => t === "lesson_started")).toHaveLength(1);
    expect(h.mounts[0].unmounted).toBe(true);
    expect(h.calls.at(-1)).toEqual(["audio.stop"]);
    const n = h.events.length;
    tick(h, 99999);
    h.player.next();
    expect(h.events).toHaveLength(n);
    expect(h.player.getState().canNext).toBe(false);
  });
  test("a lesson that ends on a widget beat unmounts the widget when it finishes", () => {
    const scene = structuredClone(SCENE);
    scene.beats = [scene.beats[3]];
    const h = build({ scene });
    h.player.start();
    tick(h, readyMs(3));
    h.mounts[0].req.onComplete(good("correct", 1));
    tick(h, 99999);
    expect(h.player.getState()).toMatchObject({ finished: true, beatId: "1.1.4" });
    expect(h.mounts[0].unmounted).toBe(true);
  });

  test("back after the end plays the last beat again without a second beat_completed", () => {
    const h = build();
    playAll(h);
    const n = h.events.length;
    h.player.back();
    expect(h.player.getState()).toMatchObject({ beatId: "1.1.4", finished: false, phase: "playing" });
    h.player.repeat();
    expect(h.events).toHaveLength(n);
  });
  test("canBack is true once started and canNext only on a beat that was completed before", () => {
    const h = build();
    expect(h.player.getState().canBack).toBe(false);
    h.player.start();
    expect(h.player.getState()).toMatchObject({ canBack: true, canNext: false });
    expect(h.player.getState().completedBeats).toEqual([]);
    toBeat(h, 1);
    expect(h.player.getState().completedBeats).toEqual(["1.1.1"]);
  });
});

describe("rules that hold everywhere", () => {
  test("the script and the student use the same function: the same stage call", () => {
    const a = build();
    a.player.start();
    tick(a, 500);
    const scripted = a.performs[0];
    const b = build();
    b.player.start();
    b.player.performAction("teacher", "walk");
    expect(b.performs[0]).toEqual(scripted);
    b.player.performAction("apple", "highlight", { glow: 2 });
    expect(b.performs[1]).toEqual({ target: "apple", kind: "act", name: "highlight", args: { glow: 2 } });
    for (const move of ["idle", "listen", "walk", "reach", "pick_up", "carry", "place", "react"]) {
      b.player.performAction("student", move);
      expect(b.performs.at(-1).kind).toBe("move");
    }
  });

  test("student input never changes the beats: the beat list is what the scene file says", () => {
    const h = build();
    h.player.start();
    toBeat(h, 3);
    h.mounts[0].req.onComplete(good("wrong", 0));
    h.player.setLang("ur");
    h.player.setSpeed(2);
    expect(h.player.getState().beatIds).toEqual(SCENE.beats.map((b: any) => b.id));
    expect(h.player.getState().beatCount).toBe(5);
  });

  test("every progress event and lesson context is complete and well formed", () => {
    const h = build();
    h.player.start();
    toBeat(h, 3);
    tick(h, readyMs(3));
    h.mounts[0].req.onComplete(good("correct", 1));
    tick(h, 99999);
    for (const e of h.events) {
      expect(Object.keys(e).sort()).toEqual(["at", "data", "id", "pcId", "schema_version", "studentId", "type"]);
      expect(e).toMatchObject({ schema_version: 1, pcId: "pc-1", studentId: "student-1", at: "2026-11-21T10:00:00.000Z" });
    }
    expect(new Set(h.events.map((e) => e.id)).size).toBe(h.events.length);
    for (const c of h.contexts) expect(Object.keys(c).sort()).toEqual(["beat", "chapter", "lesson", "schema_version", "widgetState"]);
  });

  test("lesson context is published on every way of entering a beat", () => {
    const h = build();
    h.player.start();
    toBeat(h, 2);
    const count = h.contexts.length;
    h.player.back();
    expect(h.contexts.length).toBe(count + 1);
    expect(h.contexts.at(-1)).toMatchObject({ beat: "1.1.2" });
    h.player.repeat();
    h.player.next();
    expect(h.contexts.at(-1)).toMatchObject({ beat: "1.1.3" });
  });

  test("getState returns a copy, subscribers hear every change but not their own subscription, unsubscribe works", () => {
    const h = build();
    const seen: any[] = [];
    const off = h.player.subscribe((s: any) => seen.push(s));
    expect(seen).toEqual([]);
    h.player.start();
    expect(seen.length).toBeGreaterThan(0);
    const s = h.player.getState() as any;
    s.beatId = "hacked";
    s.completedBeats.push("x");
    s.beatIds.push("x");
    expect(h.player.getState().beatId).toBe("1.1.1");
    expect(h.player.getState().completedBeats).toEqual([]);
    expect(h.player.getState().beatIds).toHaveLength(5);
    off();
    const n = seen.length;
    tick(h, 100);
    expect(seen).toHaveLength(n);
  });

  test("the same scene and the same ticks give the same events and the same state (scene = f(state))", () => {
    const run = () => {
      const h = build();
      h.player.start();
      toBeat(h, 3);
      tick(h, 700);
      h.player.setLang("ur");
      tick(h, 2000);
      h.mounts[0].req.onComplete(good("correct", 1));
      tick(h, 99999);
      return { events: h.events, state: h.player.getState(), performs: h.performs };
    };
    expect(run()).toEqual(run());
  });

  test("the engine uses no real clock, timer or random: it runs with them all disabled", () => {
    const boom = () => {
      throw new Error("real time or randomness used");
    };
    const spies = [
      vi.spyOn(Date, "now").mockImplementation(boom),
      vi.spyOn(Math, "random").mockImplementation(boom),
      vi.spyOn(globalThis, "setTimeout").mockImplementation(boom),
      vi.spyOn(globalThis, "setInterval").mockImplementation(boom),
    ];
    try {
      const h = build();
      h.player.start();
      toBeat(h, 3);
      tick(h, readyMs(3));
      h.mounts[0].req.onComplete(good("correct", 1));
      tick(h, 99999);
      expect(h.player.getState().beatId).toBe("1.1.5");
    } finally {
      spies.forEach((s) => s.mockRestore());
    }
  });

  test("destroy unmounts the widget, stops the audio, and later calls do nothing", () => {
    const h = build();
    h.player.start();
    toBeat(h, 3);
    h.player.destroy();
    expect(h.mounts[0].unmounted).toBe(true);
    expect(h.calls.at(-1)).toEqual(["audio.stop"]);
    const calls = h.calls.length;
    const events = h.events.length;
    h.player.tick(100000);
    h.player.next();
    h.player.back();
    h.player.pause();
    h.player.performAction("teacher", "walk");
    h.mounts[0].req.onComplete(good());
    h.player.destroy();
    expect(h.calls).toHaveLength(calls);
    expect(h.events).toHaveLength(events);
  });
});

afterAll(() => {
  const out = process.env.P1_PLAYER_DUMP;
  if (out) writeFileSync(out, JSON.stringify({ events: ALL_EVENTS, contexts: ALL_CONTEXTS }));
});
