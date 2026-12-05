// @vitest-environment jsdom
// Verifies whole-practice submission and bilingual review without chapter gating. Owner: Majid.
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { InterfaceProvider } from "../src/InterfaceLanguage";
import { LessonPractice } from "../src/features/chapter-01/quiz/LessonPractice";
import { pageHash, readPage } from "../src/navigation";
import bank from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/quiz.json";
import dictionary from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/practice-strings.json";
import concepts from "../../../contracts/concepts.json";

const strings = dictionary.strings as Record<
  string,
  { en: string; ur: string }
>;
test("the canonical lesson bank has twelve original bilingual items and existing concepts", () => {
  expect(bank.scope).toBe("lesson");
  expect(bank.questions).toHaveLength(12);
  expect(new Set(bank.questions.map((q) => q.id)).size).toBe(12);
  for (const q of bank.questions) {
    expect(q.lesson).toBe("1.1");
    expect(q.level).toBe("lesson");
    expect(q.options.some((option) => option.id === q.correctOptionId)).toBe(
      true,
    );
    for (const concept of q.concepts)
      expect(concepts.concepts.some((item) => item.id === concept)).toBe(true);
    for (const key of [
      q.stem,
      q.explanation,
      ...q.options.map((option) => option.text),
    ]) {
      expect(strings[key].en.length).toBeGreaterThan(10);
      expect(strings[key].ur).toMatch(/[\u0600-\u06ff]/);
    }
  }
  for (const id of "abcd")
    expect(bank.questions.filter((q) => q.correctOptionId === id)).toHaveLength(
      3,
    );
  expect(readPage(pageHash("lesson-practice"))).toBe("lesson-practice");
});

test("practice permits edits, submits once, explains answers in both languages and retries the whole bank", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div"),
    root = createRoot(host),
    outcomes = vi.fn();
  const click = async (label: string) => {
    const button = Array.from(host.querySelectorAll("button")).find(
      (item) => item.textContent === label,
    )!;
    expect(button).toBeTruthy();
    await act(async () => button.click());
  };
  try {
    await act(async () =>
      root.render(
        <InterfaceProvider>
          <LessonPractice onBack={() => {}} onOutcomes={outcomes} />
        </InterfaceProvider>,
      ),
    );
    await click("English");
    expect(
      host.querySelector<HTMLButtonElement>(".lesson-practice-actions .primary")
        ?.disabled,
    ).toBe(true);
    expect(host.querySelector("[role='status']")).toBeNull();
    for (let i = 0; i < 12; i++) {
      const nav = host.querySelectorAll<HTMLButtonElement>(
        ".lesson-practice-items button",
      );
      await act(async () => nav[i].click());
      const stem = host.querySelector("#practice-question")!.textContent;
      const q = bank.questions.find((item) => strings[item.stem].en === stem)!;
      expect(
        Math.floor(bank.questions.findIndex((item) => item.id === q.id) / 4),
      ).toBe(Math.floor(i / 4));
      const correctText =
        strings[
          q.options.find((option) => option.id === q.correctOptionId)!.text
        ].en;
      const options = Array.from(
        host.querySelectorAll<HTMLButtonElement>(
          ".lesson-practice-options button",
        ),
      );
      expect(
        options.map((option) => option.querySelector("span")?.textContent),
      ).toEqual(["A", "B", "C", "D"]);
      if (i === 0) {
        const wrong = options.find(
          (option) => !option.textContent!.endsWith(correctText),
        )!;
        await act(async () => wrong.click());
        expect(host.querySelector("[role='status']")).toBeNull();
      }
      const correct = options.find((option) =>
        option.textContent!.endsWith(correctText),
      )!;
      await act(async () => correct.click());
    }
    await click(strings["practice.submit"].en);
    expect(outcomes).toHaveBeenCalledTimes(1);
    expect(outcomes.mock.calls[0][0]).toEqual([
      expect.objectContaining({
        type: "quiz_submitted",
        data: expect.objectContaining({
          scope: "lesson",
          lesson: "1.1",
          score: 1,
        }),
      }),
    ]);
    expect(host.textContent).toContain(strings["practice.review"].en);
    expect(
      host.querySelectorAll(".lesson-practice-options button:disabled"),
    ).toHaveLength(4);
    await click("اردو");
    expect(host.querySelector(".lesson-practice")?.getAttribute("dir")).toBe(
      "rtl",
    );
    expect(host.textContent).toContain(strings["practice.correct"].ur);
    expect(
      host.querySelector(".lesson-practice-explanation")?.textContent,
    ).toMatch(/[\u0600-\u06ff]/);
    await click(strings["practice.retry"].ur);
    expect(host.querySelector("[role='status']")).toBeNull();
    expect(
      host.querySelectorAll('.lesson-practice-options [aria-pressed="true"]'),
    ).toHaveLength(0);
    expect(host.querySelectorAll(".lesson-practice-items button")).toHaveLength(
      12,
    );
    expect(outcomes).toHaveBeenCalledTimes(1);
  } finally {
    await act(async () => root.unmount());
    localStorage.clear();
    vi.unstubAllGlobals();
  }
});
