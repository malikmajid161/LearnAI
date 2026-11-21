// @vitest-environment jsdom
// Acceptance tests for P1-player-01 (the preview page). Written by the Planner.
// The Builder must not edit this file (AGENTS.md section 6).
// The preview is what a person opens to see the lesson player working. It uses the demo lesson,
// a stand-in stage and a stand-in widget; the real stage and widgets replace them in later tasks.
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act } from "react";
import { mountPreview } from "../../../packages/player/preview/preview";
import { STRINGS } from "./harness";

/* eslint-disable @typescript-eslint/no-explicit-any */
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLElement;
let mounted: ReturnType<typeof mountPreview> | null = null;
let frame: (ms: number) => void = () => {};
let stopped = 0;
const clock = {
  onFrame(cb: (ms: number) => void) {
    frame = cb;
    return () => {
      stopped += 1;
    };
  },
};
const q = (sel: string) => host.querySelector(sel) as HTMLElement | null;
const advance = (ms: number) => act(() => frame(ms));

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  stopped = 0;
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  if (mounted) act(() => mounted!.destroy());
  mounted = null;
  host.remove();
  vi.restoreAllMocks();
});
function open() {
  act(() => {
    mounted = mountPreview(host, { clock });
  });
}

describe("the player preview", () => {
  test("it starts the demo lesson by itself and shows caption, controls, stage and panels", () => {
    open();
    expect(mounted!.player.getState()).toMatchObject({ lessonId: "1.1", beatId: "1.1.1", phase: "playing" });
    expect(q('[data-role="caption"]')!.textContent).toBe(STRINGS.strings["1.1.1.n"].en);
    for (const c of ["back", "play-pause", "next", "repeat", "hint"]) expect(q(`[data-control="${c}"]`)).not.toBeNull();
    expect(q('[data-role="stage"] [data-character="teacher"]')).not.toBeNull();
    expect(q('[data-role="stage"] [data-character="student"]')).not.toBeNull();
    expect(q('[data-role="stage"] [data-object="apple"]')).not.toBeNull();
    for (const p of ["events", "context", "defects"]) expect(q(`[data-panel="${p}"]`)).not.toBeNull();
    expect(q('[data-panel="events"]')!.textContent).toContain("lesson_started");
    expect(JSON.parse(q('[data-panel="context"]')!.textContent!)).toMatchObject({ lesson: "1.1", beat: "1.1.1" });
  });

  test("the stage shows what the characters do: a scripted move changes the character on screen", () => {
    open();
    expect(q('[data-character="teacher"]')!.getAttribute("data-move")).toBe("idle");
    advance(500);
    expect(q('[data-character="teacher"]')!.getAttribute("data-move")).toBe("walk");
    advance(1000);
    expect(q('[data-character="teacher"]')!.getAttribute("data-move")).toBe("reach");
    advance(1000);
    expect(q('[data-object="apple"]')!.getAttribute("data-acted")).toBe("true");
  });

  test("the whole demo lesson can be played to the end, including the stand-in widget", () => {
    open();
    for (let i = 0; i < 3; i++) advance(99999);
    expect(q('[data-role="caption"]')!.textContent).toBe(STRINGS.strings["1.1.4.n"].en);
    expect(q('[data-demo-choice="a"]')).not.toBeNull();
    advance(99999);
    expect(mounted!.player.getState().phase).toBe("waiting");
    act(() => (q('[data-demo-choice="a"]') as HTMLElement).click());
    expect(q('[data-role="caption"]')!.textContent).toMatch(/^Correct\. Your score is 100% after 1 try\./);
    expect(q('[data-panel="events"]')!.textContent).toContain("activity_completed");
    advance(99999);
    advance(99999);
    expect(q('[data-role="done"]')).not.toBeNull();
    const lines = q('[data-panel="events"]')!.textContent!.split("\n").filter(Boolean);
    expect(lines.filter((l) => l.startsWith("beat_completed"))).toHaveLength(5);
  });

  test("a wrong choice speaks the other reaction with the real score", () => {
    open();
    for (let i = 0; i < 4; i++) advance(99999);
    act(() => (q('[data-demo-choice="b"]') as HTMLElement).click());
    expect(q('[data-role="caption"]')!.textContent).toBe("Not this time. Your score is 0%.");
  });

  test("missing audio shows up in the defects panel, because the preview has no audio", () => {
    open();
    expect(q('[data-panel="defects"]')!.textContent).toContain("audio_missing");
  });

  test("the language switch works in the preview and keeps the place", () => {
    open();
    advance(700);
    act(() => (q('[data-control="lang"][data-lang="ur"]') as HTMLElement).click());
    expect(q('[data-role="caption"]')!.textContent).toBe(STRINGS.strings["1.1.1.n"].ur);
    expect(mounted!.player.getState()).toMatchObject({ beatId: "1.1.1", clockMs: 700 });
  });

  test("closing the preview stops the frame loop and the player", () => {
    open();
    act(() => mounted!.destroy());
    mounted = null;
    expect(stopped).toBe(1);
  });
});
