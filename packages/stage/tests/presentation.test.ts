// Tests deterministic object handling within reserved character lanes. Owner: Majid.
import { expect, test } from "vitest";
import { presenterAt, assistantAt } from "../src/presentation";

test("presenter enters, picks up, carries, places and rests in sequence", () => {
  expect(
    [0, 1500, 2200, 4000, 7000, 8500].map(
      (clock) => presenterAt(clock).actor.move,
    ),
  ).toEqual(["walk", "listen", "pick up", "carry", "place", "idle"]);
  expect(presenterAt(1500).holding).toBe(false);
  expect(presenterAt(4000).holding).toBe(true);
  expect(presenterAt(8500).holding).toBe(false);
});
test("character and held object positions are repeatable and never invade the demonstration", () => {
  for (let clock = 0; clock <= 20000; clock += 40) {
    const presenter = presenterAt(clock),
      assistant = assistantAt(clock);
    expect(presenterAt(clock)).toEqual(presenter);
    expect(presenter.actor.at.y).toBe(91);
    expect(presenter.actor.at.x).toBeGreaterThanOrEqual(5.5);
    expect(presenter.actor.at.x).toBeLessThanOrEqual(8);
    expect(presenter.prop.x).toBeGreaterThan(110);
    expect(presenter.prop.x + 24).toBeLessThan(174);
    expect(assistant.at.x).toBeGreaterThanOrEqual(91);
    expect(assistant.at.x).toBeLessThanOrEqual(92);
  }
});
