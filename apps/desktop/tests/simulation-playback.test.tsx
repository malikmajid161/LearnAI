// @vitest-environment jsdom
// Verifies that live experiments animate, pause and replay without advancing narration. Owner: Majid.
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { GuidedPlayer } from "../src/features/guided-learning/GuidedPlayer";
import {
  guidedLessons,
  guideText,
} from "../src/features/guided-learning/catalog";

test("What-if has a controlled simulation clock independent of the narration timeline", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const frames = new Map<number, FrameRequestCallback>();
  let id = 0,
    now = 0;
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(++id, callback);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (value: number) =>
    frames.delete(value),
  );
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const host = document.createElement("div"),
    root = createRoot(host);
  const button = (key: Parameters<typeof guideText>[0]) =>
    Array.from(host.querySelectorAll("button")).find(
      (item) => item.textContent === guideText(key, "en"),
    )!;
  async function advance(time: number) {
    now = time;
    const pending = Array.from(frames.values());
    frames.clear();
    await act(async () => pending.forEach((callback) => callback(time)));
  }
  try {
    await act(async () =>
      root.render(<GuidedPlayer lesson={guidedLessons[2]} language="en" />),
    );
    await act(async () => button("tryChange").click());
    const beginning = host.querySelector("svg")?.outerHTML;
    await advance(1600);
    const moving = host.querySelector("svg")?.outerHTML;
    expect(moving).not.toBe(beginning);
    expect(
      host.querySelector<HTMLInputElement>(".gl-timeline input")?.value,
    ).toBe("0");
    await act(async () => button("pauseSimulation").click());
    await advance(3200);
    expect(host.querySelector("svg")?.outerHTML).toBe(moving);
    await act(async () => button("restartSimulation").click());
    expect(host.querySelector("svg")?.outerHTML).toBe(beginning);
    await act(async () => button("play").click());
    expect(host.querySelector(".gl-setting-grid")).toBeNull();
  } finally {
    await act(async () => root.unmount());
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});
