// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import {
  evaluate,
  garden,
  gardenTest,
  qualityRows,
  predict,
  recycling,
  inspect,
  characterCount,
  pixels,
  attendanceTotal,
} from "../src/features/chapter-02/data/models";
import {
  selectTasks,
  scoreTasks,
  tasks,
} from "../src/features/chapter-02/quiz/tasks";
import { Assessment } from "../src/features/chapter-02/quiz/Assessment";
import { EvidenceLab } from "../src/features/chapter-02/visual-learning/DataVisual";
import {
  recordAttempt,
  readProgress,
  saveDraft,
  readDraft,
  progressKey,
} from "../src/features/chapter-02/progress/store";
import { readPage } from "../src/navigation";
import knowledge from "../../../content/chapters/ch02_data_the_fuel_of_ai/chatbot/knowledge.json";
import { retrieveGuidance } from "@learnai/progress/guidance";

test("data representation calculations preserve units and Unicode characters", () => {
  expect(characterCount("A😀ب")).toBe(3);
  expect(pixels(12)).toBe(144);
  expect(attendanceTotal([24, 18, 30])).toBe(72);
});
test("nearest-example answers change from the supplied label, not a scripted result", () => {
  expect(predict(recycling, 2.5, 7.5).label).toBe("bottle");
  const altered = recycling.map((r) => ({
    ...r,
    label: r.label === "bottle" ? "can" : "bottle",
  }));
  expect(predict(altered, 2.5, 7.5).label).toBe("can");
  expect(predict([], 1, 2).label).toBe("unknown");
});
test("held-out garden reference distinguishes group failure from overall score", () => {
  const narrow = evaluate(qualityRows("sun"), gardenTest),
    broad = evaluate(garden, gardenTest);
  expect(narrow).toMatchObject({
    correct: 2,
    total: 4,
    groups: { sun: { correct: 2, total: 2 }, shade: { correct: 0, total: 2 } },
  });
  expect(broad).toMatchObject({
    correct: 4,
    total: 4,
    groups: { shade: { correct: 2, total: 2 } },
  });
  expect(gardenTest.every((t) => !garden.some((r) => r.id === t.id))).toBe(
    true,
  );
});
test("missing and copied records are reported without treating missing as zero", () => {
  expect(inspect(qualityRows("missing"))).toMatchObject({
    missing: 1,
    duplicates: 0,
    usable: expect.any(Array),
  });
  expect(inspect(qualityRows("missing")).usable).toHaveLength(3);
  expect(inspect(qualityRows("duplicate"))).toMatchObject({ duplicates: 1 });
  expect(inspect(qualityRows("duplicate")).usable).toHaveLength(4);
});
test("mixed task bank has full lesson coverage and changed chapter subsets", () => {
  expect(tasks).toHaveLength(36);
  for (const scope of ["2.1", "2.2", "2.3"]) {
    expect(selectTasks(scope, 1)).toHaveLength(12);
    expect(new Set(selectTasks(scope, 1).map((q) => q.kind)).size).toBe(3);
  }
  const first = selectTasks("chapter", 1),
    second = selectTasks("chapter", 2);
  expect(first).toHaveLength(24);
  expect(new Set(first.map((q) => q.id)).size).toBe(24);
  expect(first.map((q) => q.id)).not.toEqual(second.map((q) => q.id));
  expect(first.some((q) => !second.some((a) => q.id === a.id))).toBe(true);
  expect(first.map((q) => q.difficulty)).toEqual([
    ...Array(8).fill("easy"),
    ...Array(8).fill("medium"),
    ...Array(8).fill("hard"),
  ]);
});
test("multi-part scoring awards partial credit once per position", () => {
  const q = tasks.find((q) => q.kind === "sort")!;
  const s = scoreTasks([q], { [q.id]: [q.answer[0], "invalid", "invalid"] });
  expect(s.points).toBe(1);
  expect(s.available).toBe(3);
  expect(s.raw).toBeCloseTo(1 / 3);
  expect(scoreTasks([q], {}).points).toBe(0);
});
test("chapter routes resolve all lesson areas without exposing absent Chapter 5", () => {
  for (const l of [1, 2, 3])
    for (const part of ["", "/activity", "/quiz"])
      expect(readPage(`#/lesson/2.${l}${part}`)).toBe("chapter-two");
  expect(readPage("#/chapter/2/quiz")).toBe("chapter-two");
  expect(readPage("#/lesson/3.1")).toBe("guided-course");
  expect(readPage("#/lesson/5.1")).toBe("home");
});
test("chapter guidance retrieves authored content and blocks during quizzes", () => {
  for (const e of knowledge)
    expect(
      retrieveGuidance(knowledge, {
        query: e.question.en,
        chapter: 2,
        lang: "en",
        assessment: false,
      }),
    ).toMatchObject({ status: "found", source: e.id });
  expect(
    retrieveGuidance(knowledge, {
      query: "labels",
      chapter: 2,
      lang: "en",
      assessment: true,
    }),
  ).toEqual({ status: "blocked" });
});
test("attempts are idempotent and isolated by the preview student", () => {
  localStorage.clear();
  sessionStorage.clear();
  const a = {
    id: "a",
    scope: "chapter",
    startedAt: "2026-11-25",
    submittedAt: "2026-11-25",
    seconds: 3,
    points: 1,
    available: 2,
    raw: 0.5,
    awarded: 0.5,
    completion: false,
    answers: {},
    concepts: {},
  };
  recordAttempt(a);
  recordAttempt(a);
  expect(readProgress().attempts).toHaveLength(1);
  const key = progressKey();
  sessionStorage.setItem(
    "learnai.preview.access.v1",
    JSON.stringify({
      role: "student",
      id: "another",
      name: "Another",
      classId: "local-class-1",
    }),
  );
  expect(progressKey()).not.toBe(key);
  expect(readProgress().attempts).toHaveLength(0);
  sessionStorage.clear();
  localStorage.clear();
});
test("live evidence controls recompute results when the visitor input changes", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div"),
    root = createRoot(host);
  try {
    await act(async () => root.render(<EvidenceLab lesson={1} lang="en" />));
    expect(host.textContent).toContain("Total: 72");
    const ranges = host.querySelectorAll('input[type="range"]');
    await act(async () => {
      const input = ranges[1] as HTMLInputElement;
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )!.set!.call(input, "10");
      input.dispatchEvent(new Event("change", { bubbles: true }));
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(host.textContent).toContain("Total: 58");
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
test("timer expiry submits one full attempt, retains raw marks and ends chatbot blocking", async () => {
  localStorage.clear();
  sessionStorage.clear();
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div"),
    root = createRoot(host);
  const states: boolean[] = [];
  const listener = (e: Event) => states.push((e as CustomEvent).detail);
  window.addEventListener("learnai:assessment-status", listener);
  try {
    await act(async () =>
      root.render(<Assessment scope="chapter" lang="en" onBack={() => {}} />),
    );
    const start = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Start assessment"),
    )!;
    await act(async () => start.click());
    expect(readDraft("chapter")).not.toBeNull();
    await act(async () => vi.advanceTimersByTime(25 * 60 * 1000));
    expect(readProgress().attempts).toHaveLength(1);
    expect(readProgress().attempts[0]).toMatchObject({
      raw: 0,
      awarded: 0,
      seconds: 1500,
    });
    expect(host.textContent).toContain("Your result");
    await act(async () => vi.advanceTimersByTime(2000));
    expect(readProgress().attempts).toHaveLength(1);
    expect(states.at(-1)).toBe(false);
  } finally {
    await act(async () => root.unmount());
    window.removeEventListener("learnai:assessment-status", listener);
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.clear();
  }
});
test("a refreshed active attempt restores the original clock and answers", async () => {
  localStorage.clear();
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  saveDraft({
    id: "restored",
    scope: "2.1",
    began: Date.now() - 1499 * 1000,
    index: 0,
    answers: {},
  });
  const host = document.createElement("div"),
    root = createRoot(host);
  try {
    await act(async () =>
      root.render(<Assessment scope="2.1" lang="en" onBack={() => {}} />),
    );
    expect(host.querySelector('[role="timer"]')).not.toBeNull();
    await act(async () => vi.advanceTimersByTime(1500));
    expect(readProgress().attempts[0]).toMatchObject({
      id: "restored",
      scope: "2.1",
    });
  } finally {
    await act(async () => root.unmount());
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.clear();
  }
});
test("fourth guided completion preserves raw marks and cannot create a fifth scored attempt", async () => {
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const seed = {
    scope: "chapter",
    startedAt: "2026-11-25",
    submittedAt: "2026-11-25",
    seconds: 1500,
    points: 0,
    available: 36,
    raw: 0,
    awarded: 0,
    completion: false,
    answers: {},
    concepts: {},
  };
  for (let i = 0; i < 3; i++) recordAttempt({ ...seed, id: `old-${i}` });
  const chosen = selectTasks("chapter", 4),
    answers = Object.fromEntries(
      chosen.map((q) => [q.id, q.answer.map(() => "2")]),
    );
  saveDraft({
    id: "fourth",
    scope: "chapter",
    began: Date.now(),
    index: chosen.length - 1,
    answers,
  });
  const host = document.createElement("div"),
    root = createRoot(host);
  try {
    await act(async () =>
      root.render(<Assessment scope="chapter" lang="en" onBack={() => {}} />),
    );
    const submit = Array.from(host.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Submit full attempt"),
    )!;
    await act(async () => submit.click());
    const saved = readProgress().attempts.at(-1)!;
    expect(saved.completion).toBe(true);
    expect(saved.raw).toBeLessThan(0.7);
    expect(saved.awarded).toBe(0.7);
    expect(readProgress().attempts).toHaveLength(4);
    expect(host.textContent).not.toContain("New full attempt");
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
    localStorage.clear();
  }
});
