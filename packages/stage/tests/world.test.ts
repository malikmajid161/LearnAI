import { expect, test } from "vitest";
import { World } from "../src/world";
test("held props follow hands; pause and restore keep deterministic positions", () => {
  const world = new World();
  world.setup({
    characters: [{ id: "child", rig: "student", at: { x: 30, y: 82 } }],
    objects: [{ id: "item", asset: "usb", at: { x: 34, y: 68 } }],
  });
  world.perform({ target: "child", name: "pick_up", args: { object: "item" } });
  world.perform({
    target: "child",
    name: "carry",
    args: { to: { x: 60, y: 82 }, duration: 1000 },
  });
  world.tick(500);
  const halfway = world.snapshot();
  expect(halfway.props[0].at.x).toBeCloseTo(49.6);
  world.setTimeScale(0);
  world.tick(9000);
  expect(world.snapshot()).toEqual(halfway);
  world.setTimeScale(2);
  world.tick(250);
  expect(world.snapshot().actors[0].at.x).toBe(60);
  world.restore(halfway);
  world.setTimeScale(1);
  world.tick(500);
  expect(world.snapshot().actors[0].at.x).toBe(60);
  world.perform({
    target: "child",
    name: "place",
    args: { object: "item", to: { x: 64, y: 70 } },
  });
  expect(world.snapshot().props[0]).toMatchObject({
    at: { x: 64, y: 70 },
    heldBy: undefined,
  });
});
test("hand over transfers actual attachment to receiver", () => {
  const world = new World();
  world.setup({
    characters: [
      { id: "a", rig: "teacher", at: { x: 30, y: 82 } },
      { id: "b", rig: "student", at: { x: 40, y: 82 } },
    ],
    objects: [{ id: "o", asset: "usb", at: { x: 34, y: 69 } }],
  });
  world.perform({ target: "a", name: "pick_up", args: { object: "o" } });
  world.perform({
    target: "a",
    name: "hand_over",
    args: { object: "o", toActor: "b" },
  });
  expect(world.snapshot().props[0].heldBy).toBe("b");
});
