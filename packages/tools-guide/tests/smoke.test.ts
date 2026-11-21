import { expect, test } from "vitest";

test("tools-guide module can be imported", async () => {
  const module = await import("../src/index");
  expect(Object.keys(module)).toEqual([]);
});
