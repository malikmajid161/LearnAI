// @vitest-environment jsdom
// Verifies practical work and questions form one bilingual, whole-retry quiz. Owner: Majid.
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { InterfaceProvider } from "../src/InterfaceLanguage";
import { LessonQuizWorkflow } from "../src/features/chapter-01/quiz/LessonQuizWorkflow";
import { runRepairComparison } from "../src/features/chapter-01/quiz/workflow-model";
import workflow from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/quiz-workflow.json";
import bank from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/quiz.json";
import dictionary from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/practice-strings.json";

test("repair predictions change through the actual recognizer rather than a quiz answer key", () => {
  expect(runRepairComparison("mouse").label).toBe("mouse");
  expect(runRepairComparison("usb").label).toBe("usb");
});

test("drag and keyboard practical work, questions, bilingual review and full retry share one workflow", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div"),
    root = createRoot(host),
    outcomes = vi.fn();
  const strings = dictionary.strings as Record<
    string,
    { en: string; ur: string }
  >;
  const visibleButton = (label: string) =>
    Array.from(host.querySelectorAll<HTMLButtonElement>("button")).find(
      (button) =>
        !button.closest("[hidden]") &&
        (button.textContent === label ||
          button.getAttribute("aria-label") === label),
    )!;
  const click = async (label: string) => {
    const button = visibleButton(label);
    expect(button).toBeTruthy();
    await act(async () => button.click());
  };
  const drop = async (target: Element, kind: string, id: string) => {
    const event = new Event("drop", { bubbles: true });
    Object.defineProperty(event, "dataTransfer", {
      value: { getData: (type: string) => (type === kind ? id : "") },
    });
    await act(async () => target.dispatchEvent(event));
  };
  try {
    await act(async () =>
      root.render(
        <InterfaceProvider>
          <LessonQuizWorkflow onBack={() => {}} onOutcomes={outcomes} />
        </InterfaceProvider>,
      ),
    );
    await click("English");
    expect(visibleButton(workflow.strings.next.en).disabled).toBe(true);
    const buckets = host.querySelectorAll(".qwf-bucket");
    await drop(buckets[0], "application/x-learnai-quiz-card", "metal");
    for (const card of ["compact", "angled", "mouse"]) {
      await act(async () =>
        host.querySelector<HTMLButtonElement>(`[data-card="${card}"]`)!.click(),
      );
      const target =
        card === "mouse" ? workflow.strings.mouse.en : workflow.strings.usb.en;
      await click(workflow.strings.placeIn.en.replace("{group}", target));
    }
    expect(buckets[0].querySelectorAll("li")).toHaveLength(3);
    expect(buckets[1].querySelectorAll("li")).toHaveLength(1);
    await click(workflow.strings.next.en);
    expect(visibleButton(workflow.strings.next.en).disabled).toBe(true);
    await drop(
      host.querySelectorAll(".qwf-order li")[2],
      "application/x-learnai-quiz-order",
      "test",
    );
    expect(
      Array.from(host.querySelectorAll(".qwf-order li strong")).map(
        (item) => item.textContent,
      ),
    ).toEqual([
      workflow.strings.collect.en,
      workflow.strings.name.en,
      workflow.strings.test.en,
    ]);
    await click(
      workflow.strings.moveUp.en.replace("{card}", workflow.strings.test.en),
    );
    await click(
      workflow.strings.moveDown.en.replace("{card}", workflow.strings.test.en),
    );
    await click(workflow.strings.next.en);
    expect(host.querySelector(".qwf-computed strong")?.textContent).toBe(
      workflow.strings.mouse.en,
    );
    expect(visibleButton(workflow.strings.questions.en).disabled).toBe(true);
    const select = host.querySelector<HTMLSelectElement>(".qwf-repair select")!;
    await act(async () => {
      select.value = "usb";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await click(workflow.strings.run.en);
    expect(host.querySelector(".qwf-computed strong")?.textContent).toBe(
      workflow.strings.usb.en,
    );
    await click(workflow.strings.questions.en);
    const questions = host.querySelector(".qwf-question-stage")!;
    for (let i = 0; i < bank.questions.length; i++) {
      const navigation = questions.querySelectorAll<HTMLButtonElement>(
        ".lesson-practice-items button",
      );
      await act(async () => navigation[i].click());
      const stem = questions.querySelector("#practice-question")?.textContent;
      const q = bank.questions.find((item) => strings[item.stem].en === stem)!;
      const answer =
        strings[
          q.options.find((option) => option.id === q.correctOptionId)!.text
        ].en;
      const button = Array.from(
        questions.querySelectorAll<HTMLButtonElement>(
          ".lesson-practice-options button",
        ),
      ).find((option) => option.textContent!.endsWith(answer))!;
      await act(async () => button.click());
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
          attempts: 1,
        }),
      }),
    ]);
    expect(host.querySelectorAll(".qwf-review details article")).toHaveLength(
      12,
    );
    await click("اردو");
    expect(host.querySelector(".quiz-workflow")?.getAttribute("dir")).toBe(
      "rtl",
    );
    expect(host.querySelector(".qwf-review")?.textContent).toContain(
      workflow.strings.sortWhy.ur,
    );
    await click(workflow.strings.retry.ur);
    expect(host.querySelectorAll(".qwf-bucket li")).toHaveLength(0);
    expect(visibleButton(workflow.strings.next.ur).disabled).toBe(true);
    expect(
      host.querySelectorAll(
        '.qwf-question-stage .lesson-practice-options button[aria-pressed="true"]',
      ),
    ).toHaveLength(0);
    expect(outcomes).toHaveBeenCalledTimes(1);
  } finally {
    await act(async () => root.unmount());
    localStorage.clear();
    vi.unstubAllGlobals();
  }
});
