// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { LessonTwoActivity } from "../src/features/chapter-01/activity/LessonTwoActivity";
import { pageHash, readPage } from "../src/navigation";

vi.mock("../src/features/access/HeaderAccount", () => ({
  HeaderAccount: () => null,
}));

test("sorts library requests by drop and click, with retry and completion", () => {
  expect(readPage(pageHash("lesson-two-activity"))).toBe("lesson-two-activity");
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const click = (selector: string) =>
    act(() => host.querySelector<HTMLButtonElement>(selector)!.click());
  const data = new Map<string, string>();
  const transfer = {
    setData: (type: string, value: string) => data.set(type, value),
    getData: (type: string) => data.get(type),
    get types() {
      return [...data.keys()];
    },
  };
  function drag(type: string, selector: string) {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, "dataTransfer", { value: transfer });
    act(() => {
      host.querySelector(selector)!.dispatchEvent(event);
    });
    return event;
  }
  const rule = '[data-desk="rule"]';
  const ai = '[data-desk="ai"]';

  try {
    act(() => root.render(<LessonTwoActivity />));
    click(ai);
    expect(host.querySelector('[role="status"]')?.textContent).toContain(
      "Try the other desk",
    );
    drag("dragstart", ".library-request");
    expect(drag("dragover", rule).defaultPrevented).toBe(true);
    drag("drop", rule);
    expect(host.querySelector('[role="status"]')?.textContent).toContain(
      "Shelf B",
    );
    click(".library-next");
    for (const desk of [ai, rule, ai]) {
      click(desk);
      click(".library-next");
    }
    expect(host.textContent).toContain("All four requests sorted");
  } finally {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
