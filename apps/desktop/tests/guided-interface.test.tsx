// @vitest-environment jsdom
// Exercises every new lesson's transport and practical whole-attempt workflow. Owner: Majid.
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { GuidedPlayer } from "../src/features/guided-learning/GuidedPlayer";
import { GuidedPractice } from "../src/features/guided-learning/GuidedPractice";
import {
  guidedLessons,
  guideText,
} from "../src/features/guided-learning/catalog";

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.stubGlobal("requestAnimationFrame", () => 1);
  vi.stubGlobal("cancelAnimationFrame", () => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

for (const lesson of guidedLessons)
  test(`${lesson.id}: transport, repeat, Urdu captions and live inputs work`, async () => {
    const host = document.createElement("div"),
      root = createRoot(host);
    const button = (label: string) =>
      Array.from(host.querySelectorAll("button")).find(
        (item) => item.textContent === label,
      )!;
    try {
      await act(async () =>
        root.render(<GuidedPlayer lesson={lesson} language="en" />),
      );
      expect(host.querySelector("audio")?.getAttribute("src")).toContain(
        `${lesson.id}.1.mp3`,
      );
      await act(async () => button(guideText("play", "en")).click());
      const play = vi.mocked(HTMLMediaElement.prototype.play),
        calls = play.mock.calls.length;
      await act(async () => button(guideText("repeat", "en")).click());
      expect(play.mock.calls.length).toBeGreaterThan(calls);
      await act(async () => button(guideText("next", "en")).click());
      expect(host.querySelector("audio")?.getAttribute("src")).toContain(
        `${lesson.id}.2.mp3`,
      );
      await act(async () => button(guideText("pause", "en")).click());
      await act(async () => button(guideText("soundOn", "en")).click());
      expect(host.querySelector("audio")?.muted).toBe(true);
      await act(async () => button(guideText("tryChange", "en")).click());
      expect(host.querySelector(".gl-setting-grid")).not.toBeNull();
      const oldMetrics = host.querySelector(".gl-metrics")?.textContent;
      const oldScene = host.querySelector("svg")?.outerHTML;
      const input = host.querySelector<HTMLInputElement>(
        ".gl-setting-grid input[type=range]",
      )!;
      await act(async () => {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value",
        )!.set!.call(input, input.max);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
      // The changed teaching input must recompute the visible evidence.
      expect(host.querySelector(".gl-metrics")?.textContent).not.toContain(
        "NaN",
      );
      expect(
        `${host.querySelector(".gl-metrics")?.textContent}|${host.querySelector("svg")?.outerHTML}`,
      ).not.toBe(`${oldMetrics}|${oldScene}`);
      await act(async () =>
        root.render(<GuidedPlayer lesson={lesson} language="ur" />),
      );
      expect(host.querySelector(".gl-player-heading h2")?.textContent).toBe(
        lesson.strings[lesson.sections[1].title].ur,
      );
      expect(host.querySelector("audio")?.getAttribute("src")).toContain(
        `${lesson.id}.2.mp3`,
      );
      const captions = host.querySelectorAll(
        ".gl-media-settings select",
      )[1] as HTMLSelectElement;
      await act(async () => {
        captions.value = "ur";
        captions.dispatchEvent(new Event("change", { bubbles: true }));
      });
      expect(host.querySelector(".gl-caption")?.getAttribute("dir")).toBe(
        "rtl",
      );
      expect(host.querySelector(".gl-caption p")?.textContent).toMatch(
        /[\u0600-\u06ff]/,
      );
      expect(host.querySelector("svg")?.getAttribute("viewBox")).toBe(
        "0 0 1000 600",
      );
    } finally {
      await act(async () => root.unmount());
    }
  });

test("whole chapter attempts retain actual marks, cap scored attempts and award completion separately", async () => {
  const host = document.createElement("div"),
    root = createRoot(host),
    events: CustomEvent[] = [];
  const capture = (event: Event) => events.push(event as CustomEvent);
  window.addEventListener("learnai:quiz-outcomes", capture);
  const button = (label: string) =>
    Array.from(host.querySelectorAll("button")).find(
      (item) => item.textContent === label,
    )!;
  try {
    await act(async () =>
      root.render(<GuidedPractice lessonId="3.1" chapter={3} language="ur" />),
    );
    await act(async () => button(guideText("start", "en")).click());
    expect(host.querySelector(".gl-practice")?.getAttribute("lang")).toBe("en");
    for (let attempt = 1; attempt <= 4; attempt++) {
      for (const select of Array.from(
        host.querySelectorAll<HTMLSelectElement>(".gl-sort-rows select"),
      )) {
        await act(async () => {
          select.value = "0";
          select.dispatchEvent(new Event("change", { bubbles: true }));
        });
      }
      for (const item of Array.from(host.querySelectorAll("button")).filter(
        (item) => item.textContent === guideText("confirmOrder", "en"),
      ))
        await act(async () => item.click());
      for (const fieldset of Array.from(host.querySelectorAll("fieldset")))
        await act(async () =>
          fieldset.querySelector<HTMLInputElement>("input")!.click(),
        );
      const submit = button(guideText("submit", "en"));
      expect(submit.disabled).toBe(false);
      await act(async () => {
        submit.click();
        submit.click();
      });
      expect(events).toHaveLength(attempt);
      expect(events.at(-1)?.detail[0].data.attempts).toBe(attempt);
      if (attempt < 4)
        await act(async () => button(guideText("retry", "en")).click());
    }
    expect(host.querySelector("footer")?.textContent).toContain(
      guideText("result", "en"),
    );
    expect(host.textContent).toContain("70%");
    expect(
      events
        .at(-1)
        ?.detail.some(
          (item: { type: string }) => item.type === "chapter_passed",
        ),
    ).toBe(true);
  } finally {
    window.removeEventListener("learnai:quiz-outcomes", capture);
    await act(async () => root.unmount());
  }
});

test("expired chapter attempt submits once and blocks a late answer", async () => {
  vi.useFakeTimers();
  const host = document.createElement("div"),
    root = createRoot(host),
    events: CustomEvent[] = [];
  const capture = (event: Event) => events.push(event as CustomEvent);
  window.addEventListener("learnai:quiz-outcomes", capture);
  try {
    await act(async () =>
      root.render(<GuidedPractice lessonId="4.1" chapter={4} language="en" />),
    );
    const start = Array.from(host.querySelectorAll("button")).find(
      (item) => item.textContent === guideText("start", "en"),
    )!;
    await act(async () => start.click());
    await act(async () => vi.advanceTimersByTime(20 * 60 * 1000 + 1000));
    expect(events).toHaveLength(1);
    expect(events[0].detail[0].data.score).toBe(0);
    expect(
      Array.from(host.querySelectorAll("fieldset")).every(
        (item) => item.disabled,
      ),
    ).toBe(true);
    await act(async () => vi.advanceTimersByTime(1000));
    expect(events).toHaveLength(1);
  } finally {
    window.removeEventListener("learnai:quiz-outcomes", capture);
    await act(async () => root.unmount());
  }
});
