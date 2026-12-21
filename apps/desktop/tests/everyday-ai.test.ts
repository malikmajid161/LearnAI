import { expect, test } from "vitest";
import {
  readDigit,
  suggestWords,
  recommend,
} from "@learnai/widgets-sim/everyday-ai";
import model from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/digit-model.json";
import {
  sentences,
  books,
} from "../src/features/chapter-01/visual-learning/everyday-data";
test("digit image predictions match independently computed scikit-learn references, including a real mistake", () => {
  for (const sample of model.samples)
    expect(readDigit(model.centroids, sample.pixels)).toBe(sample.reference);
  expect(model.samples.some((s) => s.reference !== s.truth)).toBe(true);
  expect(readDigit(model.centroids, Array(64).fill(0))).toBeNull();
});
test("word suggestions change with context and with learned text evidence", () => {
  expect(suggestWords(sentences, "Please bring the")[0].word).toBe("book");
  expect(suggestWords(sentences, "Pack your")[0].word).toBe("bag");
  expect(suggestWords(sentences, "unseen")).toEqual([]);
  expect(
    suggestWords(["the pencil", "the pencil", "the book"], "the")[0].word,
  ).toBe("pencil");
});
test("book recommendations use the reader history and exclude already liked books", () => {
  expect(recommend(books, ["stars", "moon"])[0].id).toBe("rocket");
  expect(recommend(books, ["football", "cricket"])[0].id).toBe("team");
  expect(recommend(books, [])).toEqual([]);
  expect(
    recommend(books, ["stars", "moon"]).some((r) =>
      ["stars", "moon"].includes(r.id),
    ),
  ).toBe(false);
});
