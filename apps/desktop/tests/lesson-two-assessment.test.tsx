// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { LessonQuiz } from "../src/features/chapter-01/lesson-01-02/quiz/LessonQuiz";

test("scenario assessment exposes 18 progressive tasks and submits partial marks once on expiry", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const submitted = vi.fn();
  window.addEventListener("learnai:lesson-assessment-submitted", submitted);
  const click = async (label: string) => {
    const button = Array.from(host.querySelectorAll("button")).find(
      (b) => b.getAttribute("aria-label") === label,
    );
    if (!button) throw new Error(label);
    await act(async () => button.click());
  };
  try {
    await act(async () => root.render(<LessonQuiz onBack={() => {}} />));
    expect(host.querySelectorAll(".scenario-steps button")).toHaveLength(18);
    expect(host.querySelector(".scenario-card header")?.textContent).toContain(
      "Easy",
    );
    await click("Task 7: Build the training pipeline");
    expect(host.querySelector(".scenario-card header")?.textContent).toContain(
      "Medium",
    );
    await click("Task 13: Reason about misleading evidence");
    expect(host.querySelector(".scenario-card header")?.textContent).toContain(
      "Hard",
    );
    await click("Task 1: Identify the decision method");
    const selects = host.querySelectorAll("select");
    await act(async () => {
      selects[0].value = "Written instruction";
      selects[0].dispatchEvent(new Event("change", { bubbles: true }));
    });
    await act(async () => {
      selects[1].value = "Learned from examples";
      selects[1].dispatchEvent(new Event("change", { bubbles: true }));
    });
    await act(async () => vi.advanceTimersByTime(25 * 60 * 1000));
    expect(host.querySelector(".scenario-result")?.textContent).toContain(
      "2 / 23 marks",
    );
    expect(submitted).toHaveBeenCalledTimes(1);
    expect((submitted.mock.calls[0][0] as CustomEvent).detail.reason).toBe(
      "time-expired",
    );
    await act(async () => vi.advanceTimersByTime(5000));
    expect(submitted).toHaveBeenCalledTimes(1);
  } finally {
    await act(async () => root.unmount());
    host.remove();
    window.removeEventListener(
      "learnai:lesson-assessment-submitted",
      submitted,
    );
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
