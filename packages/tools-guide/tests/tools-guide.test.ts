import { expect, test } from "vitest";
import { scenarios, scoreScenarios, toolFamilies } from "../src";

test("every visible string has English and Urdu", () => {
  const texts = [
    ...toolFamilies.flatMap((f) => [f.name, f.summary, f.failure, f.check, ...f.steps]),
    ...scenarios.flatMap((s) => [s.problem, s.why]),
  ];
  for (const text of texts) {
    expect(text.en.trim()).not.toBe("");
    expect(text.ur).toMatch(/[\u0600-\u06ff]/);
  }
});

test("every scenario has a unique id and a real answer", () => {
  expect(new Set(scenarios.map((s) => s.id)).size).toBe(scenarios.length);
  for (const s of scenarios)
    expect(toolFamilies.map((f) => f.id)).toContain(s.answer);
});

test("scoring counts only correct choices", () => {
  expect(scoreScenarios({}).correct).toBe(0);
  expect(scoreScenarios({ crop: "vision", dictate: "vision", fake: "vision" }).correct).toBe(1);
  const perfect = Object.fromEntries(scenarios.map((s) => [s.id, s.answer]));
  expect(scoreScenarios(perfect)).toEqual({ correct: 6, total: 6 });
});
