import { expect, test } from "vitest";

test("widgets-sim module can be imported", async () => {
  const module = await import("../src/index");
  expect(Object.keys(module)).toEqual([]);
});
