// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { ClassJoinGuide } from "../../../app/src/features/access/ClassJoinGuide";
const state = vi.hoisted(() => ({ language: "en" }));
vi.mock("../../../app/src/InterfaceLanguage", () => ({
  useInterfaceLanguage: () => ({ language: state.language }),
}));
it.each(["en", "ur"])(
  "shares the actual class code with student steps in %s",
  async (language) => {
    state.language = language;
    Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
    const copy = vi.fn(async () => {});
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: copy },
    });
    const node = document.createElement("div");
    const root = createRoot(node);
    try {
      await act(async () =>
        root.render(
          <ClassJoinGuide code="K7M2-Q9XB" open className="Class 10 A" />,
        ),
      );
      expect(node.querySelector("output")?.textContent).toBe("K7M2-Q9XB");
      expect(node.textContent).toContain("Class 10 A");
      expect(node.querySelectorAll("ol li")).toHaveLength(4);
      expect(node.textContent).toContain(
        language === "ur" ? "وائی فائی" : "same Wi-Fi",
      );
      await act(async () => node.querySelector("button")!.click());
      expect(copy).toHaveBeenCalledWith("K7M2-Q9XB");
      await act(async () =>
        root.render(
          <ClassJoinGuide
            code="K7M2-Q9XB"
            open={false}
            className="Class 10 A"
          />,
        ),
      );
      expect(node.textContent).toContain(
        language === "ur" ? "شمولیت بند" : "Joining is closed",
      );
    } finally {
      await act(async () => root.unmount());
    }
  },
);
