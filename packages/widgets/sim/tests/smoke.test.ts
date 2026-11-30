import { expect, test } from "vitest";

test("widgets-sim module can be imported", async () => {
  const module = await import("../src/index");
  expect(module.mountGuidedSort).toBeTypeOf("function");
  expect(module.mountRecognizerLab).toBeTypeOf("function");
  expect(module.recognizeNearestExample).toBeTypeOf("function");
});
