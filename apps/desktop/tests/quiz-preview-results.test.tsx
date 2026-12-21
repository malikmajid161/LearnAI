// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CourseHome } from "../src/CourseHome";
import {
  readPreviewResults,
  recordPreviewResult,
  savePreviewResults,
} from "../src/features/chapter-01/quiz/preview-results";
test("overview shows real last marks and percentage, retains best after lower retry, and reloads preview", () => {
  localStorage.clear();
  expect(readPreviewResults()).toBeNull();
  const empty = renderToStaticMarkup(
    createElement(CourseHome, { page: "chapter", navigate: () => {} }),
  );
  expect(empty).toContain("Not attempted yet");
  expect(empty).not.toContain("0 / 20 marks");
  let summary = recordPreviewResult(null, { correct: 16, total: 20 });
  summary = recordPreviewResult(summary, { correct: 13, total: 20 });
  savePreviewResults(summary);
  expect(readPreviewResults()).toEqual(summary);
  const html = renderToStaticMarkup(
    createElement(CourseHome, {
      page: "chapter",
      navigate: () => {},
      quizSummary: readPreviewResults(),
    }),
  );
  expect(html).toContain("13 / 20 marks");
  expect(html).toContain("65%");
  expect(html).toContain("16 / 20 · 80%");
  expect(html).toContain("Keep practising");
  localStorage.setItem(
    "learnai.preview.chapter-1.quiz.v1",
    '{"attempts":1,"last":{"correct":99,"total":20},"best":{}}',
  );
  expect(readPreviewResults()).toBeNull();
  const failure = vi
    .spyOn(Storage.prototype, "setItem")
    .mockImplementation(() => {
      throw new Error("Storage unavailable");
    });
  expect(() => savePreviewResults(summary)).not.toThrow();
  failure.mockRestore();
  localStorage.clear();
});
