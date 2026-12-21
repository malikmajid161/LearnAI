// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { ChapterQuiz } from "../src/features/chapter-01/quiz/ChapterQuiz";
import bank from "../../../content/chapters/ch01_what_is_ai/quiz/bank.json";
import strings from "../../../content/chapters/ch01_what_is_ai/quiz/strings.json";
test("20-question bank has bilingual explanations, taught concepts and four balanced answer positions", () => {
  expect(bank.questions).toHaveLength(20);
  expect(new Set(bank.questions.map((q) => q.id)).size).toBe(20);
  for (const id of "abcd")
    expect(bank.questions.filter((q) => q.correctOptionId === id)).toHaveLength(
      5,
    );
  for (const q of bank.questions) {
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options.map((o) => o.text)).size).toBe(4);
    for (const key of [
      q.stem,
      q.explanation,
      ...q.options.map((o) => o.text),
    ]) {
      const value = strings.strings[key as keyof typeof strings.strings];
      expect(value.en.length).toBeGreaterThan(8);
      expect(value.ur.length).toBeGreaterThan(8);
    }
  }
});
test("complete failing attempt, read explanations, retry and pass; switching language preserves an answer", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host),
    outcomes = vi.fn();
  const button = (label: string) =>
    Array.from(host.querySelectorAll<HTMLButtonElement>("button")).find((b) =>
      b.textContent?.includes(label),
    )!;
  const click = async (b: HTMLElement) => {
    expect(b).toBeTruthy();
    await act(async () => b.click());
  };
  try {
    await act(async () =>
      root.render(
        <ChapterQuiz
          onBack={() => {}}
          onLesson={() => {}}
          onOutcomes={outcomes}
        />,
      ),
    );
    await click(button("Start quiz"));
    await click(button("Review answers"));
    expect(button("Submit quiz").disabled).toBe(true);
    await click(
      host.querySelector<HTMLButtonElement>(".quiz-navigator>div button")!,
    );
    for (let attempt = 0; attempt < 2; attempt++) {
      for (let i = 0; i < 20; i++) {
        const stem = host.querySelector(".quiz-question-card h2")!.textContent;
        const q = bank.questions.find(
          (q) =>
            strings.strings[q.stem as keyof typeof strings.strings].en === stem,
        )!;
        const option =
          attempt === 0 && i < 7
            ? q.options.find((o) => o.id !== q.correctOptionId)!.id
            : q.correctOptionId;
        await click(
          host.querySelector<HTMLInputElement>(`input[value="${option}"]`)!,
        );
        if (i === 0 && attempt === 0) {
          await click(button("Roman Urdu"));
          expect(
            host.querySelector<HTMLInputElement>(`input[value="${option}"]`)!
              .checked,
          ).toBe(true);
          await click(button("English"));
        }
        await click(button(i < 19 ? "Next question" : "Review answers"));
      }
      await click(button("Submit quiz"));
      expect(host.querySelector(".quiz-result-score")!.textContent).toContain(
        attempt === 0 ? "13" : "20",
      );
      expect(host.querySelectorAll(".quiz-explanation")).toHaveLength(20);
      expect(outcomes).toHaveBeenCalledTimes(attempt + 1);
      expect(
        outcomes.mock.calls[attempt][0].map((e: { type: string }) => e.type),
      ).toEqual(
        attempt === 0
          ? ["quiz_submitted"]
          : ["quiz_submitted", "chapter_passed"],
      );
      if (attempt === 0) await click(button("Try a new attempt"));
    }
    expect(host.querySelector(".quiz-passed")).not.toBeNull();
    expect(host.querySelector(".quiz-history")!.textContent).toContain(
      "13 / 20",
    );
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
