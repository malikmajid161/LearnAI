// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { LessonOneActivity } from "../src/features/chapter-01/activity/LessonOneActivity";

vi.mock("../src/InterfaceLanguage", () => ({
  useInterfaceLanguage: () => ({ language: "en" }),
}));

test("scans a dropped visitor and a clicked student, then offers the next lesson", () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const data = new Map<string, string>();
  const transfer = {
    setData: (type: string, value: string) => data.set(type, value),
    getData: (type: string) => data.get(type),
    get types() {
      return [...data.keys()];
    },
  };
  function dragEvent(type: string, target: Element) {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, "dataTransfer", { value: transfer });
    act(() => {
      target.dispatchEvent(event);
    });
    return event;
  }

  try {
    act(() => root.render(<LessonOneActivity />));
    const [student, visitor] = Array.from(host.querySelectorAll("button"));
    const scanner = host.querySelector(".lesson-one-scan-target")!;

    dragEvent("dragstart", visitor);
    expect(dragEvent("dragover", scanner).defaultPrevented).toBe(true);
    dragEvent("drop", scanner);
    expect(host.querySelector("output")?.textContent).toContain(
      "Gate stays closed",
    );
    expect(host.querySelector("a")).toBeNull();

    act(() => student.click());
    expect(host.querySelector("output")?.textContent).toContain("Gate open");
    expect(host.querySelector("a")?.textContent).toBe("Open Lesson 1.2");
  } finally {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
