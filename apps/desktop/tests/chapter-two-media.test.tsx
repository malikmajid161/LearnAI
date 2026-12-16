// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { LessonPlayer } from "../src/features/chapter-02/visual-learning/LessonPlayer";
import { lessons } from "../src/features/chapter-02/content";
import { readProgress } from "../src/features/chapter-02/progress/store";
import {
  readMediaPreferences,
  saveMediaPreferences,
  captionAt,
} from "../src/features/chapter-02/visual-learning/media";
import roman from "../../../content/chapters/ch02_data_the_fuel_of_ai/captions.roman.json";
import { Scene } from "../src/features/chapter-02/visual-learning/Scene";
import { renderToStaticMarkup } from "react-dom/server";

test("Roman captions exist for all sections and media settings are independent of interface language", () => {
  localStorage.clear();
  saveMediaPreferences({ captions: "roman", voice: "ur" });
  localStorage.setItem("learnai.interface-language", "ur");
  expect(readMediaPreferences()).toEqual({ captions: "roman", voice: "ur" });
  localStorage.setItem("learnai.interface-language", "en");
  expect(readMediaPreferences()).toEqual({ captions: "roman", voice: "ur" });
  for (const lesson of lessons) {
    const entries = (roman as Record<string, string[]>)[lesson.id];
    expect(entries).toHaveLength(lesson.sections.length);
    expect(
      entries.every((s) => s.length > 50 && !/[\u0600-\u06ff]/.test(s)),
    ).toBe(true);
    expect(
      lesson.sections.every((s) => s.detail.en.length > s.text.en.length),
    ).toBe(true);
  }
  expect(captionAt("One sentence. Another sentence.", 0, 10000)).toBe(
    "One sentence.",
  );
  expect(captionAt("One sentence. Another sentence.", 9999, 10000)).toBe(
    "Another sentence.",
  );
  localStorage.clear();
});
test("switching Urdu interface keeps Roman captions, section position and English audio source", async () => {
  localStorage.clear();
  saveMediaPreferences({ captions: "roman", voice: "en" });
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const pause = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {}),
    play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const host = document.createElement("div"),
    root = createRoot(host);
  try {
    await act(async () =>
      root.render(<LessonPlayer lesson={lessons[0]} lang="ur" />),
    );
    expect(host.querySelector(".c2-spoken-caption")?.getAttribute("dir")).toBe(
      "ltr",
    );
    expect(host.querySelector(".c2-spoken-caption")?.textContent).toContain(
      "Socho tum school",
    );
    const nav = host.querySelectorAll("aside button");
    await act(async () => (nav[1] as HTMLButtonElement).click());
    const source = host.querySelector("audio")?.getAttribute("src");
    expect(source).toContain("2.1.2.wav");
    await act(async () =>
      root.render(<LessonPlayer lesson={lessons[0]} lang="en" />),
    );
    expect(host.querySelector("audio")?.getAttribute("src")).toBe(source);
    expect(
      (
        host.querySelector(
          '[data-media-control="captions"]',
        ) as HTMLSelectElement
      ).value,
    ).toBe("roman");
    expect(host.querySelector(".c2-spoken-caption")?.textContent).toContain(
      "Yeh dawat",
    );
    await act(async () =>
      (
        host.querySelector(
          ".c2-player-controls button.primary",
        ) as HTMLButtonElement
      ).click(),
    );
    expect(play).toHaveBeenCalled();
  } finally {
    await act(async () => root.unmount());
    pause.mockRestore();
    play.mockRestore();
    vi.unstubAllGlobals();
    localStorage.clear();
  }
});
test("a checkpoint scrolls into view, then a correct answer resumes the next section", async () => {
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const pause = vi
    .spyOn(HTMLMediaElement.prototype, "pause")
    .mockImplementation(() => {});
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const host = document.createElement("div"),
    root = createRoot(host);
  try {
    await act(async () =>
      root.render(<LessonPlayer lesson={lessons[0]} lang="en" />),
    );
    await act(async () =>
      (host.querySelectorAll("aside button")[1] as HTMLButtonElement).click(),
    );
    const checkpointScroll = vi.fn(),
      lessonScroll = vi.fn();
    Object.assign(host.querySelector(".c2-checkpoint h3")!, {
      scrollIntoView: checkpointScroll,
    });
    Object.assign(host.querySelector(".c2-player h2")!, {
      scrollIntoView: lessonScroll,
    });
    await act(async () =>
      host.querySelector("audio")!.dispatchEvent(new Event("ended")),
    );
    expect(host.textContent).toContain("Playback paused here");
    expect(checkpointScroll).toHaveBeenCalledOnce();
    expect(readProgress().sections["2.1"]).toBeUndefined();
    const correct = Array.from(
      host.querySelectorAll(".c2-check-options button"),
    ).find((b) =>
      b.textContent?.includes("Character count"),
    ) as HTMLButtonElement;
    await act(async () => correct.click());
    await act(async () =>
      (
        host.querySelector(".c2-checkpoint>button") as HTMLButtonElement
      ).click(),
    );
    expect(readProgress().sections["2.1"]).toContain(1);
    expect(lessonScroll).toHaveBeenCalledOnce();
    expect(host.querySelector("audio")?.getAttribute("src")).toContain(
      "2.1.3.wav",
    );
    expect(play).toHaveBeenCalled();
  } finally {
    await act(async () => root.unmount());
    pause.mockRestore();
    play.mockRestore();
    vi.unstubAllGlobals();
    localStorage.clear();
  }
});
test("guided scenes show one source and computed group scores instead of a dense editable dashboard", () => {
  const source = renderToStaticMarkup(
    <Scene lesson={1} view="image" lang="en" clock={0} />,
  );
  expect(source).toContain("8 × 8 = 64");
  expect(source).not.toContain("<input");
  expect(source).not.toContain("Announcement recording");
  const before = renderToStaticMarkup(
      <Scene lesson={3} view="bias" lang="en" clock={0} />,
    ),
    after = renderToStaticMarkup(
      <Scene lesson={3} view="explore" lang="en" clock={0} />,
    );
  expect(before).toContain("0/2");
  expect(after).not.toContain("0/2");
  expect(after).toContain("2/2");
});
