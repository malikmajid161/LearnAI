// Verifies practical quiz credit comes from real responses without duplicates. Owner: Majid.
import { expect, test } from "vitest";
import {
  placeQuizCard,
  moveQuizCard,
  gradePracticalQuiz,
} from "../src/practical-rubric";

test("moving a placement replaces its old destination and ignores unknown cards or targets", () => {
  const first = placeQuizCard({}, "metal", "usb", ["metal"], ["usb", "mouse"]);
  const moved = placeQuizCard(
    first,
    "metal",
    "mouse",
    ["metal"],
    ["usb", "mouse"],
  );
  expect(first).toEqual({ metal: "usb" });
  expect(moved).toEqual({ metal: "mouse" });
  expect(
    placeQuizCard(moved, "ghost", "usb", ["metal"], ["usb", "mouse"]),
  ).toEqual(moved);
  expect(
    placeQuizCard(moved, "metal", "ghost", ["metal"], ["usb", "mouse"]),
  ).toEqual(moved);
});
test("reordering preserves all original cards and supports both directional moves", () => {
  const original = ["test", "collect", "name"];
  expect(moveQuizCard(original, 0, 2)).toEqual(["collect", "name", "test"]);
  expect(moveQuizCard(original, 2, 0)).toEqual(["name", "test", "collect"]);
  expect(moveQuizCard(original, -1, 2)).toEqual(original);
  expect(original).toEqual(["test", "collect", "name"]);
  expect(() => moveQuizCard(["a", "a"], 0, 1)).toThrow("duplicate_order_card");
});
test("each practical part earns credit once and combines with actual question marks", () => {
  const rubric = {
    placements: { metal: "usb", compact: "usb", mouse: "mouse", ghost: "usb" },
    placementKey: {
      metal: "usb",
      compact: "usb",
      angled: "usb",
      mouse: "mouse",
    },
    order: ["collect", "name", "test"],
    orderKey: ["collect", "name", "test"],
    repair: "usb",
    repairKey: "usb",
    questionCorrect: 6,
    questionAvailable: 12,
  };
  expect(gradePracticalQuiz(rubric)).toMatchObject({
    correct: 13,
    available: 20,
    score: 0.65,
  });
  expect(
    gradePracticalQuiz({
      ...rubric,
      placements: {},
      order: [],
      repair: "mouse",
      questionCorrect: 0,
    }),
  ).toMatchObject({ correct: 0, available: 20, score: 0 });
  expect(() => gradePracticalQuiz({ ...rubric, questionCorrect: 13 })).toThrow(
    "invalid_practical_rubric",
  );
});
