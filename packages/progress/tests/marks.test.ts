import { expect, test } from "vitest";
import { chapterMark } from "../src/marks";

const at = (score: number, time: number) => ({ score, at: time });
const passMark = 0.7;

test("no attempts", () => {
  expect(chapterMark([], { passMark })).toEqual({
    best: null,
    attempts: 0,
    history: [],
    status: "not-tried",
  });
});

test("a later bad attempt does not hide the best score", () => {
  const mark = chapterMark([at(0.9, 1), at(0.4, 2)], { passMark });
  expect(mark.best).toBe(0.9);
  expect(mark.status).toBe("passed");
  expect(mark.history.map((a) => a.score)).toEqual([0.4, 0.9]);
});

test("attempted but below the pass mark", () => {
  expect(chapterMark([at(0.69, 1)], { passMark }).status).toBe("not-passed");
  expect(chapterMark([at(0.7, 1)], { passMark }).status).toBe("passed");
});

test("older summary counts attempts without inventing history", () => {
  const mark = chapterMark([at(0.5, 5)], { passMark, summary: { best: 0.85, attempts: 4 } });
  expect(mark).toMatchObject({ best: 0.85, attempts: 4, status: "passed" });
  expect(mark.history).toHaveLength(1);
});

test("a recorded pass counts even without a stored score", () => {
  expect(chapterMark([], { passMark, recordedPass: true }).status).toBe("passed");
});

test("damaged records are ignored", () => {
  expect(chapterMark([at(NaN, 1), at(3, 2)], { passMark }).status).toBe("not-tried");
});
