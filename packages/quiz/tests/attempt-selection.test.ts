// FR-QUZ-005 evidence: later attempts replace at least a third of items with unused ones for the same concept. Owner: Majid.
import { expect, test } from "vitest";
import { selectNextAttempt } from "../src/attempt-selection";

const concepts = ["ai", "data", "model"];
const bank = concepts.flatMap((c) =>
  Array.from({ length: 6 }, (_, i) => ({ id: `${c}.${i}`, concepts: [c], level: "chapter", type: "mcq" })),
);
const first = bank.filter((q) => q.id.endsWith(".0") || q.id.endsWith(".1") || q.id.endsWith(".2"));
const ids = (items: { id: string }[]) => items.map((q) => q.id);
let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

test("at least one third of the items are new, and coverage per concept is unchanged", () => {
  const next = selectNextAttempt(bank, ids(first), new Set(ids(first)), random);
  expect(next.items).toHaveLength(9);
  expect(next.required).toBe(3);
  const fresh = next.items.filter((q) => !ids(first).includes(q.id));
  expect(fresh.length).toBeGreaterThanOrEqual(3);
  for (const c of concepts)
    expect(next.items.filter((q) => q.concepts[0] === c)).toHaveLength(3);
  expect(next.shortfall).toBe(0);
});

test("replacements come from the same concept as the item they replace", () => {
  const next = selectNextAttempt(bank, ids(first), new Set(ids(first)), random);
  for (const c of concepts) {
    const before = first.filter((q) => q.concepts[0] === c).length;
    expect(next.items.filter((q) => q.concepts[0] === c).length).toBe(before);
  }
});

test("items repeat only when the bank holds nothing unused", () => {
  const small = first;
  const next = selectNextAttempt(small, ids(first), new Set(ids(first)), random);
  expect(ids(next.items).sort()).toEqual(ids(first).sort());
  expect(next.replaced).toBe(0);
  expect(next.shortfall).toBe(3);
});

test("a concept with no spare item repeats while other concepts still get replaced", () => {
  const limited = bank.filter((q) => !q.id.startsWith("ai.") || q.id <= "ai.2");
  const next = selectNextAttempt(limited, ids(first), new Set(ids(first)), random);
  expect(next.replaced).toBeGreaterThanOrEqual(3);
  expect(next.items.filter((q) => q.concepts[0] === "ai").map((q) => q.id).sort()).toEqual(["ai.0", "ai.1", "ai.2"]);
});
