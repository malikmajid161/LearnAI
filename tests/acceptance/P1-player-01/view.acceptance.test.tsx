// @vitest-environment jsdom
// Acceptance tests for P1-player-01 (the player view). Written by the Planner.
// The Builder must not edit this file (AGENTS.md section 6).
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { PLAYER_LABEL_IDS, PlayerView } from "../../../packages/player/src/index";
import { STRINGS, build, good, readyMs, tick, toBeat } from "./harness";
import type { H } from "./harness";

/* eslint-disable @typescript-eslint/no-explicit-any */
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const labels = Object.fromEntries(PLAYER_LABEL_IDS.map((id) => [id, `⟦${id}⟧`])) as any;
let host: HTMLElement;
let root: Root;
let errors: any[];

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  errors = [];
  vi.spyOn(console, "error").mockImplementation((...a) => void errors.push(a));
  vi.spyOn(console, "warn").mockImplementation((...a) => void errors.push(a));
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});

function show(h: H, extra: Record<string, any> = {}) {
  act(() => root.render(createElement(PlayerView, { player: h.player, labels, ...extra })));
}
const q = (sel: string) => host.querySelector(sel) as HTMLElement | null;
const all = (sel: string) => [...host.querySelectorAll(sel)] as HTMLElement[];
const click = (sel: string) => act(() => q(sel)!.click());
const run = (h: H, ms: number) => act(() => tick(h, ms));

describe("the player view", () => {
  test("the label ids the shell must supply are exactly these", () => {
    expect([...PLAYER_LABEL_IDS].sort()).toEqual(
      [
        "control.back", "control.hint", "control.next", "control.pause", "control.play", "control.repeat", "control.retry",
        "lang.en", "lang.ur", "lesson.done", "speed.0.5", "speed.1", "speed.1.5", "speed.2", "widget.error",
      ].sort(),
    );
  });

  test("it draws the controls as real buttons, with text only from the supplied labels", () => {
    const h = build();
    h.player.start();
    show(h, { stage: createElement("i", { "data-x": "s" }, "STAGE-SLOT"), activity: createElement("i", null, "ACTIVITY-SLOT") });
    const wanted = ["back", "play-pause", "next", "repeat", "hint"];
    for (const c of wanted) {
      const el = q(`[data-control="${c}"]`)!;
      expect(el.tagName).toBe("BUTTON");
      expect(el.getAttribute("type")).toBe("button");
    }
    expect(all('[data-control="speed"]').map((e) => e.dataset.speed)).toEqual(["0.5", "1", "1.5", "2"]);
    expect(all('[data-control="lang"]').map((e) => e.dataset.lang)).toEqual(["en", "ur"]);
    for (const b of all("button")) expect(b.textContent).toMatch(/^⟦[a-z0-9.]+⟧$/);
    const leftover = host.textContent!.replaceAll(/⟦[a-z0-9.]+⟧/g, "").replace(STRINGS.strings["1.1.1.n"].en, "").replace("STAGE-SLOT", "").replace("ACTIVITY-SLOT", "");
    expect(leftover.trim()).toBe("");
    expect(q('[data-role="stage"]')!.textContent).toBe("STAGE-SLOT");
    expect(q('[data-role="activity"]')!.textContent).toBe("ACTIVITY-SLOT");
  });

  test("the caption shows the player's caption and follows it", () => {
    const h = build();
    h.player.start();
    show(h);
    expect(q('[data-role="caption"]')!.textContent).toBe(STRINGS.strings["1.1.1.n"].en);
    run(h, 99999);
    expect(q('[data-role="caption"]')!.textContent).toBe(STRINGS.strings["1.1.2.n"].en);
  });

  test("play and pause: the button toggles the player and its own label", () => {
    const h = build();
    h.player.start();
    show(h);
    expect(q('[data-control="play-pause"]')!.textContent).toBe("⟦control.pause⟧");
    click('[data-control="play-pause"]');
    expect(h.player.getState().paused).toBe(true);
    expect(q('[data-control="play-pause"]')!.textContent).toBe("⟦control.play⟧");
    expect(q('[data-control="play-pause"]')!.getAttribute("aria-pressed")).toBe("true");
    click('[data-control="play-pause"]');
    expect(h.player.getState().paused).toBe(false);
    expect(q('[data-control="play-pause"]')!.textContent).toBe("⟦control.pause⟧");
  });

  test("next is disabled until the beat was completed once; back, repeat and next drive the player", () => {
    const h = build();
    h.player.start();
    toBeat(h, 1);
    show(h);
    expect((q('[data-control="next"]') as HTMLButtonElement).disabled).toBe(true);
    click('[data-control="back"]');
    expect(h.player.getState().beatId).toBe("1.1.1");
    expect((q('[data-control="next"]') as HTMLButtonElement).disabled).toBe(false);
    click('[data-control="next"]');
    expect(h.player.getState().beatId).toBe("1.1.2");
    run(h, 700);
    click('[data-control="repeat"]');
    expect(h.player.getState().clockMs).toBe(0);
  });

  test("speed buttons set the speed and show which one is active", () => {
    const h = build();
    h.player.start();
    show(h);
    expect(q('[data-control="speed"][data-speed="1"]')!.getAttribute("aria-pressed")).toBe("true");
    click('[data-control="speed"][data-speed="2"]');
    expect(h.player.getState().speed).toBe(2);
    expect(q('[data-control="speed"][data-speed="2"]')!.getAttribute("aria-pressed")).toBe("true");
    expect(q('[data-control="speed"][data-speed="1"]')!.getAttribute("aria-pressed")).toBe("false");
  });

  test("language buttons switch the language without losing the place", () => {
    const h = build();
    h.player.start();
    toBeat(h, 1);
    run(h, 300);
    show(h);
    click('[data-control="lang"][data-lang="ur"]');
    expect(h.player.getState()).toMatchObject({ lang: "ur", beatId: "1.1.2", clockMs: 300 });
    expect(q('[data-role="caption"]')!.textContent).toBe(STRINGS.strings["1.1.2.n"].ur);
    expect(q('[data-control="lang"][data-lang="ur"]')!.getAttribute("aria-pressed")).toBe("true");
    expect(q('[data-control="lang"][data-lang="en"]')!.getAttribute("aria-pressed")).toBe("false");
  });

  test("hint calls the callback and changes nothing in the lesson", () => {
    const h = build();
    h.player.start();
    const onHint = vi.fn();
    show(h, { onHint });
    run(h, 200);
    const before = h.player.getState();
    click('[data-control="hint"]');
    expect(onHint).toHaveBeenCalledTimes(1);
    expect(h.player.getState()).toEqual(before);
  });

  test("the beat strip has one item per beat, marks the current one and the finished ones", () => {
    const h = build();
    h.player.start();
    toBeat(h, 1);
    show(h);
    const items = all("[data-beat-id]");
    expect(items.map((e) => e.dataset.beatId)).toEqual(["1.1.1", "1.1.2", "1.1.3", "1.1.4", "1.1.5"]);
    expect(items.map((e) => e.getAttribute("aria-current"))).toEqual([null, "step", null, null, null]);
    expect(items.map((e) => e.dataset.done)).toEqual(["true", "false", "false", "false", "false"]);
  });

  test("a failed widget shows the error message and a retry button that mounts it again", () => {
    const h = build();
    h.player.start();
    toBeat(h, 3);
    show(h);
    expect(q('[data-role="widget-error"]')).toBeNull();
    act(() => h.mounts[0].req.onError(new Error("boom")));
    expect(q('[data-role="widget-error"]')!.textContent).toContain("⟦widget.error⟧");
    click('[data-control="retry"]');
    expect(h.mounts).toHaveLength(2);
    expect(q('[data-role="widget-error"]')).toBeNull();
  });

  test("when the lesson ends the done message shows; reduce motion is a visible attribute", () => {
    const h = build();
    h.player.start();
    toBeat(h, 3);
    run(h, readyMs(3));
    act(() => h.mounts[0].req.onComplete(good()));
    run(h, 99999);
    run(h, 99999);
    show(h, { reduceMotion: true });
    expect(q('[data-role="done"]')!.textContent).toBe("⟦lesson.done⟧");
    expect(q('[data-role="player"]')!.getAttribute("data-reduce-motion")).toBe("true");
    expect(q('[data-role="player"]')!.getAttribute("data-phase")).toBe("done");
    act(() => root.render(createElement(PlayerView, { player: h.player, labels })));
    expect(q('[data-role="player"]')!.getAttribute("data-reduce-motion")).toBe("false");
  });

  test("after the view is removed the player no longer updates it, and React reported nothing", () => {
    const h = build();
    h.player.start();
    const unsubscribed = vi.fn();
    const original = h.player.subscribe;
    h.player.subscribe = (listener: any) => {
      const off = original(listener);
      return () => {
        unsubscribed();
        off();
      };
    };
    show(h);
    act(() => root.unmount());
    expect(unsubscribed).toHaveBeenCalled();
    expect(() => tick(h, 100)).not.toThrow();
    root = createRoot(host);
    expect(errors).toEqual([]);
  });
});
