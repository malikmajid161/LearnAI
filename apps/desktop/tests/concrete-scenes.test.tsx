// Verifies distinct computed object demonstrations and repeatable clock-driven movement. Owner: Majid.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { LessonStage } from "../src/features/guided-learning/LessonStage";
import {
  calculateScene,
  initialSettings,
} from "../src/features/guided-learning/scene-state";
import { guideText } from "../src/features/guided-learning/catalog";

const cases = [
  ["perceptron", "ball-sorting"],
  ["split", "separate-trays"],
  ["clusters", "book-shelves"],
  ["accuracy", "fruit-inspection"],
  ["matrix", "inspection-destinations"],
  ["complexity", "garden-watering"],
] as const;
for (const [kind, scene] of cases)
  test(`${kind} uses its concrete demonstration and a repeatable animation clock`, () => {
    const state = calculateScene(kind, initialSettings);
    const draw = (clock: number, language: "en" | "ur" = "en") =>
      renderToStaticMarkup(
        createElement(LessonStage, {
          state,
          kind,
          clock,
          title: scene,
          language,
          speaking: false,
          part: 4,
        }),
      );
    const first = draw(0),
      later = draw(2800),
      urdu = draw(2800, "ur");
    expect(first).toContain(`data-scene="${scene}"`);
    expect(first).not.toContain("<polyline");
    expect(later).not.toBe(first);
    expect(draw(2800)).toBe(later);
    expect(urdu).toContain(guideText("teacher", "ur"));
    expect(urdu).toContain('viewBox="0 0 1000 600"');
    expect(urdu).not.toContain("NaN");
    expect(urdu).not.toContain("undefined");
  });
test("held-out tray predictions come only from its teaching tray", () => {
  const scene = calculateScene("split", initialSettings);
  const train = scene.points.filter((row) => !row.test),
    testRows = scene.points.filter((row) => row.test);
  expect(train.every((row) => row.prediction === undefined)).toBe(true);
  expect(
    testRows.every((row) => row.prediction === 0 || row.prediction === 1),
  ).toBe(true);
  expect(
    train.every((row) => !testRows.some((testRow) => testRow.id === row.id)),
  ).toBe(true);
});
test("watering prediction amounts change with the neighbour setting while recorded water stays fixed", () => {
  const local = calculateScene("complexity", {
    ...initialSettings,
    neighbours: 1,
  });
  const broad = calculateScene("complexity", {
    ...initialSettings,
    neighbours: 17,
  });
  expect(local.garden?.map((bed) => bed.rows.map((row) => row.y))).toEqual(
    broad.garden?.map((bed) => bed.rows.map((row) => row.y)),
  );
  expect(
    local.garden?.map((bed) => bed.rows.map((row) => row.prediction)),
  ).not.toEqual(
    broad.garden?.map((bed) => bed.rows.map((row) => row.prediction)),
  );
  expect(local.garden?.some((bed) => bed.role === "testing")).toBe(false);
});

test("character torso curves contain complete control points", () => {
  const markup = renderToStaticMarkup(
    createElement(LessonStage, {
      state: calculateScene("perceptron", initialSettings),
      kind: "perceptron",
      clock: 3500,
      title: "",
      language: "en",
      speaking: false,
      part: 4,
    }),
  );
  const paths = Array.from(
    markup.matchAll(/data-part="torso" d="([^"]+)"/g),
    (match) => match[1],
  );
  expect(paths.length).toBeGreaterThan(0);
  for (const path of paths)
    for (const curve of path.matchAll(/Q([^A-Za-z]*)/g)) {
      const coordinates = curve[1].match(/[-+]?(?:\d*\.\d+|\d+\.?\d*)/g) ?? [];
      expect(coordinates.length).toBe(4);
    }
});
