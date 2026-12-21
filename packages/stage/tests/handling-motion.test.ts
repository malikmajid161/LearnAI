import { expect, test } from "vitest";
import { World, actorHand } from "../src/world";
import { walkingPose, bendJoint } from "../src/presentation";

test("timed reach, lift and placement remain continuous, attached and recoverable", () => {
  const world = new World();
  world.setup({
    characters: [{ id: "teacher", rig: "teacher", at: { x: 35, y: 82 } }],
    objects: [{ id: "usb", asset: "usb-metal", at: { x: 40, y: 66.5 } }],
  });
  const initial = actorHand(world.snapshot().actors[0]);
  world.perform({
    target: "teacher",
    name: "reach",
    args: { object: "usb", duration: 600 },
  });
  expect(actorHand(world.snapshot().actors[0])).toEqual(initial);
  world.tick(600);
  expect(actorHand(world.snapshot().actors[0])).toEqual({ x: 40, y: 66.5 });
  world.perform({
    target: "teacher",
    name: "pick_up",
    args: { object: "usb", duration: 700 },
  });
  expect(world.snapshot().props[0].at).toEqual({ x: 40, y: 66.5 });
  world.tick(350);
  const mid = world.snapshot();
  expect(mid.props[0].at).toEqual(actorHand(mid.actors[0]));
  world.setTimeScale(0);
  world.tick(3000);
  expect(world.snapshot()).toEqual(mid);
  world.restore(mid);
  world.setTimeScale(1);
  world.tick(350);
  world.perform({
    target: "teacher",
    name: "place",
    args: { object: "usb", to: { x: 50, y: 70 }, duration: 600 },
  });
  world.tick(300);
  expect(world.snapshot().props[0].heldBy).toBe("teacher");
  world.tick(300);
  expect(world.snapshot().props[0]).toMatchObject({
    at: { x: 50, y: 70 },
    heldBy: undefined,
  });
});
test("walking has alternating lifted feet and ends with both feet planted", () => {
  const actor = {
    id: "a",
    rig: "student",
    move: "walk",
    since: 0,
    at: { x: 13, y: 82 },
    tween: {
      from: { x: 10, y: 82 },
      to: { x: 20, y: 82 },
      start: 0,
      duration: 2000,
    },
  };
  const pose = walkingPose(actor, 600);
  expect(pose.leftLift + pose.rightLift).toBeGreaterThan(0);
  expect(pose.leftLift * pose.rightLift).toBe(0);
  expect(walkingPose(actor, 2000)).toEqual({
    swing: 0,
    leftLift: 0,
    rightLift: 0,
    bob: 0,
  });
  const joint = bendJoint([0, 0], [40, 20], 32, 35);
  expect(Math.hypot(...joint)).toBeCloseTo(32);
  expect(Math.hypot(joint[0] - 40, joint[1] - 20)).toBeCloseTo(35);
});
