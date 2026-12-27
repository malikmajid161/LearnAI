// Checks the Chapter 6 image maths and that the lessons are registered and locked by default. Owner: Majid.
import { expect, test } from "vitest";
import { guidedLessons } from "../../../app/src/features/guided-learning/catalog";
import { readPage } from "../../../app/src/navigation";
import { badge, brighten, convolve, gridSize, mix, patchSum, valueCount, verticalEdge } from "../../../app/src/features/guided-learning/vision";
import { calculateScene, initialSettings } from "../../../app/src/features/guided-learning/scene-state";

test("the numbers quoted in the 6.1 narration are computed", () => {
  const grid = badge();
  expect(gridSize(grid)).toBe(64);
  expect(valueCount(8, 8, 3)).toBe(192);
  expect(valueCount(1000, 1000, 3)).toBe(3_000_000);
  expect(grid[0][0]).toBe(40);
  expect(grid[3][3]).toBe(220);
  expect(brighten(grid, 40)[0][0]).toBe(80);
  expect(brighten(grid, 40)[3][3]).toBe(255);
  expect(mix(255, 200, 0)).toEqual([255, 200, 0]);
  expect(() => valueCount(0, 8, 3)).toThrow("bad_size");
});

test("the numbers quoted in the 6.2 narration are computed", () => {
  const grid = badge();
  expect(patchSum(grid, verticalEdge, 2, 0)).toBe(720);
  expect(patchSum(grid, verticalEdge, 2, 2)).toBe(0);
  const map = convolve(grid, verticalEdge);
  expect(map).toHaveLength(6);
  expect(Math.max(...map.flat())).toBe(720);
  expect(Math.min(...map.flat())).toBe(-720);
  expect(() => patchSum(grid, verticalEdge, 6, 6)).toThrow("patch_outside_image");
  // a horizontal edge is invisible to this filter
  const horizontal = grid.map((row, r) => row.map(() => (r < 4 ? 40 : 220)));
  expect(Math.max(...convolve(horizontal, verticalEdge).flat().map(Math.abs))).toBe(0);
});

test("lessons 6.1 and 6.2 are registered and locked by default", () => {
  const six = guidedLessons.filter((lesson) => lesson.chapter === 6);
  expect(six.map((lesson) => lesson.id)).toEqual(["6.1", "6.2"]);
  for (const lesson of six) {
    expect(lesson.sections).toHaveLength(8);
    for (const section of lesson.sections) expect(lesson.strings[section.narration].ur).toBeTruthy();
  }
  expect(readPage("#/lesson/6.1")).toBe("locked-lesson");
  expect(readPage("#/chapter/6")).toBe("locked-chapter");
  expect(readPage("#/lesson/6.2", false, true)).toBe("guided-course");
  expect(readPage("#/lesson/6.3", false, true)).toBe("locked-lesson");
  const metrics = calculateScene("vision", initialSettings).metrics;
  expect(metrics.map((m) => m.value)).toEqual(["64", "720"]);
});
