import { expect, test } from "vitest";
import { createPlayer, PlayerView, PLAYER_LABEL_IDS } from "../src/index";

test("the public player API exposes the engine, view and shell label contract", () => {
  expect(createPlayer).toBeTypeOf("function");
  expect(PlayerView).toBeTypeOf("function");
  expect(PLAYER_LABEL_IDS).toContain("control.pause");
});
