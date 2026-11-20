import { describe, it, expect } from "vitest";
import { clipBoundary } from "./boundary";
describe("rendering the real boundary", () => {
  it("clips a diagonal line", () =>
    expect(clipBoundary({ w1: 1, w2: 1, b: -1 })).toEqual([
      [0, 1],
      [1, 0],
    ]));
  it("handles vertical lines and zero y weight", () =>
    expect(clipBoundary({ w1: 1, w2: 0, b: -0.5 })).toEqual([
      [0.5, 0],
      [0.5, 1],
    ]));
  it("does not invent a line outside the feature range", () =>
    expect(clipBoundary({ w1: 1, w2: 1, b: 2 })).toEqual([]));
  it("handles degenerate zero weights without division by zero", () =>
    expect(clipBoundary({ w1: 0, w2: 0, b: 0 })).toEqual([]));
});
