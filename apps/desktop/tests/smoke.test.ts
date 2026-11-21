import { expect, test } from "vitest";

test("desktop module can be imported", async () => {
  const module = await import("../src/index");
  expect(Object.keys(module)).toEqual([]);
});
