// Checks the Chapter 10 group accuracy, personal data and evidence numbers, and registration. Owner: Majid.
import { expect, test } from "vitest";
import { guidedLessons } from "../../../app/src/features/guided-learning/catalog";
import { readPage } from "../../../app/src/navigation";
import { accuracy, checked, confidenceLevel, confidencePoints, fictionalRecord, findPersonalData, groupGap, leafAfter, leafBefore, removePersonalData, shared } from "../../../app/src/features/guided-learning/responsible";

test("the group numbers quoted in 10.1 are computed", () => {
  expect(Math.round(accuracy(leafBefore) * 100)).toBe(77);
  expect(Math.round(accuracy(leafBefore, "sunny") * 100)).toBe(90);
  expect(Math.round(accuracy(leafBefore, "shade") * 100)).toBe(50);
  expect(Math.round(groupGap(leafBefore) * 100)).toBe(40);
  expect(Math.round(accuracy(leafAfter) * 100)).toBe(87);
  expect(Math.round(accuracy(leafAfter, "shade") * 100)).toBe(80);
  expect(Math.round(groupGap(leafAfter) * 100)).toBe(10);
});

test("the personal data quoted in 10.2 is found and removed", () => {
  expect(findPersonalData(fictionalRecord)).toHaveLength(4);
  expect(removePersonalData(fictionalRecord)).toBe("wants a poster for the science fair");
  expect(findPersonalData(removePersonalData(fictionalRecord))).toHaveLength(0);
});

test("the evidence points quoted in 10.3 are computed", () => {
  expect(confidencePoints(shared)).toBe(0);
  expect(confidenceLevel(shared)).toBe("low");
  expect(confidencePoints(checked)).toBe(4);
  expect(confidenceLevel(checked)).toBe("high");
});

test("lessons 10.1 to 10.3 are registered and locked by default", () => {
  const ten = guidedLessons.filter((lesson) => lesson.chapter === 10);
  expect(ten.map((lesson) => lesson.id)).toEqual(["10.1", "10.2", "10.3"]);
  for (const lesson of ten) expect(lesson.sections).toHaveLength(8);
  expect(readPage("#/lesson/10.1")).toBe("locked-lesson");
  expect(readPage("#/lesson/10.3", [10])).toBe("guided-course");
  expect(readPage("#/lesson/10.3", [5, 6])).toBe("locked-lesson");
});
