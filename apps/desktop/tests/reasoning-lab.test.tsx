// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import {
  evaluateArrangement,
  ReasoningLab,
} from "../src/features/chapter-01/quiz/ReasoningLab";
import content from "../../../content/chapters/ch01_what_is_ai/quiz/practice.json";

test("reasoning tasks reject incomplete and wrong arrangements and accept each solution", () => {
  for (const task of content.tasks) {
    const solution = task.solution as Record<string, string | undefined>;
    expect(evaluateArrangement({}, solution)).toBe(false);
    expect(evaluateArrangement(solution, solution)).toBe(true);
    const wrong = {
      ...solution,
      [task.slots[0]]: task.items.find(
        (item) => item !== solution[task.slots[0]],
      )!,
    };
    expect(evaluateArrangement(wrong, solution)).toBe(false);
    expect(new Set(Object.values(solution)).size).toBe(task.items.length);
    for (const id of [
      task.title,
      task.body,
      task.explanation,
      ...task.items,
      ...task.slots,
    ]) {
      const text = (content.strings as Record<string, Record<string, string>>)[
        id
      ];
      expect(text.en).toBeTruthy();
      expect(text.ur).toBeTruthy();
    }
  }
});

test("click placement supports keyboard-equivalent workflow, feedback, language changes and reset", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const click = async (element: HTMLElement) => {
    await act(async () => element.click());
  };
  try {
    await act(async () => root.render(<ReasoningLab lang="en" />));
    const check = () =>
      host.querySelector<HTMLButtonElement>(".quiz-actions .primary")!;
    expect(check().disabled).toBe(true);
    for (const [slotIndex, cardIndex] of [
      [0, 2],
      [1, 1],
      [2, 0],
    ]) {
      await click(
        host.querySelectorAll<HTMLButtonElement>(".reasoning-cards button")[
          cardIndex
        ],
      );
      await click(
        host.querySelectorAll<HTMLButtonElement>(".reasoning-slot")[slotIndex],
      );
    }
    await click(check());
    expect(host.querySelector('[role="status"]')?.textContent).toContain(
      "Your arrangement is correct",
    );
    await act(async () => root.render(<ReasoningLab lang="ur" />));
    expect(check().disabled).toBe(false);
    expect(host.querySelector('[role="status"]')?.textContent).toContain(
      "Aap ki tarteeb sahi",
    );
    await click(host.querySelectorAll<HTMLButtonElement>(".reasoning-slot")[0]);
    expect(check().disabled).toBe(true);
    expect(host.querySelector('[role="status"]')).toBeNull();
    await click(
      host.querySelectorAll<HTMLButtonElement>(".quiz-actions button")[1],
    );
    expect(host.querySelectorAll(".placed-card")).toHaveLength(0);
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
