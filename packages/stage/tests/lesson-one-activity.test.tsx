/// <reference types="vite/client" />
// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LessonOneActivity } from "../../../chapters/ch01_what_is_ai/activity/LessonOneActivity";
const progress = vi.hoisted(() => vi.fn(() => true));
vi.mock("../../../app/src/features/access/course-progress", () => ({ recordCourseProgress: progress }));
vi.mock("../../../app/src/InterfaceLanguage", () => ({ useInterfaceLanguage: () => ({ language: "en" }) }));
vi.mock("../../../chapters/ch01_what_is_ai/activity/ChapterOneActivityLayout", () => ({ ChapterOneActivityLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
let host: HTMLDivElement, root: Root;
function click(text: string) {
  const button = Array.from(host.querySelectorAll("button")).find(x => x.textContent?.includes(text) || x.getAttribute("aria-label") === text);
  expect(button, text).toBeTruthy(); act(() => button!.click());
}
function drop(id: string, destination: string) {
  const target = host.querySelector(`[data-drop="${destination}"]`)!;
  const event = new Event("drop", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "dataTransfer", { value: { getData: () => id } });
  act(() => target.dispatchEvent(event));
}
function sortAll() {
  for (const id of ["calc", "card", "torch"]) drop(id, "rule");
  for (const id of ["face", "cat", "mic"]) drop(id, "guess");
  click("Next task");
}
function orderAll() {
  drop("examples", "sequence-0"); drop("pattern", "sequence-1"); drop("guess", "sequence-2"); click("Check my order"); click("Next task");
}
beforeEach(() => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  progress.mockClear(); progress.mockReturnValue(true);
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
  act(() => root.render(<LessonOneActivity/>));
});
afterEach(() => { act(() => root.unmount()); host.remove(); });
describe("Lesson 1.1 story-aligned practice", () => {
  it("sorts the actual lesson's fixed rules and AI examples, with retries", () => {
    drop("face", "rule"); expect(host.textContent).toContain("Try the other basket");
    expect(host.querySelectorAll(".l11-card")).toHaveLength(6);
    drop("invalid", "guess"); expect(host.querySelectorAll(".l11-card")).toHaveLength(6);
    click("Calculator"); click("Fixed rule");
    expect(host.querySelectorAll(".l11-card")).toHaveLength(5);
    drop("calc", "rule"); expect(host.querySelectorAll(".l11-card")).toHaveLength(5);
    expect(progress).not.toHaveBeenCalled();
  });
  it("requires the lesson's Examples → Pattern → Guess sequence, not just three cards", () => {
    sortAll(); drop("guess", "sequence-0"); drop("examples", "sequence-1"); drop("pattern", "sequence-2");
    click("Check my order"); expect(host.textContent).toContain("First the phone needs examples");
    const next = Array.from(host.querySelectorAll("button")).find(b => b.textContent?.includes("Next task"))!;
    expect(next.disabled).toBe(true); click("Start order again");
    orderAll(); expect(host.textContent).toContain("Remember the cat-and-fox mistake");
    expect(progress).not.toHaveBeenCalled();
  });
  it("requires picture verification, saves only after all tasks, and supports replay", () => {
    sortAll(); orderAll(); drop("cat", "photo"); expect(host.textContent).toContain("Look again");
    click("Finish activity"); expect(progress).not.toHaveBeenCalled();
    click("Fox"); click("Label the lesson picture");
    click("Finish activity"); expect(progress).toHaveBeenCalledExactlyOnceWith("activity.1");
    expect(host.textContent).toContain("Progress saved"); click("Try again");
    expect(host.querySelectorAll(".l11-card")).toHaveLength(6);
  });
  it("reports a save failure and retries without discarding completed work", () => {
    sortAll(); orderAll(); drop("fox", "photo"); progress.mockReturnValue(false); click("Finish activity");
    expect(host.textContent).toContain("Progress could not be saved");
    progress.mockReturnValue(true); click("Retry saving"); expect(host.textContent).toContain("Progress saved");
  });
});
