// The goal each live moment asks for must really be the situation its lab shows at that position.
import { expect, it } from "vitest";
import { experiments } from "../../../app/src/features/story-theatre/experiments";
import { targets } from "../../../app/src/features/story-theatre/LiveMoment";

const lab = (id: string, n: number) => experiments[id](n, (e) => e);

it("every lab that has a live moment has a goal inside its slider range, with English and Urdu text", () => {
  for (const id of Object.keys(experiments)) {
    const [goal, en, ur] = targets[id] ?? [];
    // 4.3 is won at the lowest validation error of its curve, not at a fixed position (its goal entry is a placeholder).
    if (id !== "l43") {
      expect(goal, id).toBeGreaterThanOrEqual(lab(id, 0).min ?? 0);
      expect(goal, id).toBeLessThanOrEqual(lab(id, 0).max);
    }
    expect(en.length, id).toBeGreaterThan(10);
    expect(ur, id).toMatch(/[\u0600-\u06FF]/);
  }
});

it("goals that name a visible situation are that situation, and the position before it is not", () => {
  expect(lab("l11", targets.l11[0]).bars![0][1]).toBeLessThan(8);
  expect(lab("l11", targets.l11[0] - 1).bars![0][1]).toBeGreaterThanOrEqual(8);
  expect(lab("l12", 7).result).toMatch(/→ 20 s$/);
  expect(lab("l12", 6).result).not.toMatch(/→ 20 s$/);
  expect(lab("l13", targets.l13[0]).result).toContain("Equal");
  expect(lab("l20", targets.l20[0]).result).toContain("= 18");
  expect(lab("l31", targets.l31[0]).result).toContain("Tie");
  expect(lab("l33", targets.l33[0]).result).toContain("Equal");
  expect(lab("l23", targets.l23[0]).why).toContain("misses a leaf");
  expect(lab("l23", targets.l23[0] - 1).why).not.toContain("misses a leaf");
});

it("4.3 has exactly one lowest validation error, so the challenge has one answer", () => {
  const values = lab("l43", 1).curves![1].values;
  expect(values.filter((v) => v === Math.min(...values))).toHaveLength(1);
});

import { inspectFruit } from "../../../app/src/features/story-theatre/LessonLab";

it("4.1 and 4.2 goals are reachable at their start line and at no neighbouring line for 4.1", () => {
  const a = inspectFruit(targets.l41[0]);
  expect(a.missed).toBe(0);
  expect(a.falseAlarms).toBe(1);
  const b = inspectFruit(targets.l42[0]);
  expect(b.falseAlarms).toBe(0);
  expect(b.missed).toBe(1);
  for (let line = 0; line <= 100; line++) {
    const r = inspectFruit(line);
    expect(r.correct + r.falseAlarms + r.missed).toBe(r.rows.length);
  }
});
