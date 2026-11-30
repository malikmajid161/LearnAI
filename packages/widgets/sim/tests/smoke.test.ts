import { expect, test } from "vitest";

test("widgets-sim module can be imported", async () => {
  const module = await import("../src/index");
  expect(module.mountDataTypeExplorer).toBeTypeOf("function");
});
