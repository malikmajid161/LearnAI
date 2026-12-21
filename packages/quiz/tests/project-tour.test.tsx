// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { ProjectTour } from "../../../app/src/features/guided-learning/ProjectTour";

const state = vi.hoisted(() => ({ language: "en" }));
vi.mock("../../../app/src/InterfaceLanguage", () => ({
  useInterfaceLanguage: () => ({ language: state.language }),
}));

it.each(["en", "ur"])(
  "provides an offline, user-controlled tour and working-route guidance in %s",
  async (language) => {
    state.language = language;
    Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
    const node = document.createElement("div");
    const root = createRoot(node);
    try {
      await act(async () => root.render(<ProjectTour />));
      const video = node.querySelector("video")!;
      expect(video.controls).toBe(true);
      expect(video.autoplay).toBe(false);
      expect(video.preload).toBe("none");
      expect(node.querySelector("source")?.getAttribute("src")).toBe(
        "/tutorial/learnai-overview.mp4",
      );
      expect(node.querySelector("track")?.getAttribute("src")).toBe(
        "/tutorial/learnai-overview.en.vtt",
      );
      expect(
        Array.from(node.querySelectorAll("ol a"), (a) =>
          a.getAttribute("href"),
        ),
      ).toEqual(["#/home", "#/dataset-builder", "#/image-training"]);
      expect(node.textContent).toContain(
        language === "ur" ? "آپ کے پہلے تین مراحل" : "Your first three steps",
      );
      expect(node.textContent).toContain(
        language === "ur" ? "کلاس کوڈ" : "class code",
      );
    } finally {
      await act(async () => root.unmount());
    }
  },
);
