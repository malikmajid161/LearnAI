// FR-PRG-007/008/009 evidence: cards carry a question and an explanation, review is the only thing that moves a card. Owner: Majid.
import { expect, test } from "vitest";
import { BOX_DAYS, cardsFromGuidance, dueCards, needsRevision, reviewCard } from "../src/flashcards";
import type { GuidanceEntry } from "../src/guidance";

const entry = (id: string, chapter: number): GuidanceEntry => ({
  id, chapter, terms: [id],
  question: { en: `Q ${id}`, ur: `س ${id}` },
  hint: { en: "h", ur: "ہ" },
  explanation: { en: `A ${id}`, ur: `ج ${id}` },
});
const cards = cardsFromGuidance([entry("a", 1), entry("b", 1), entry("c", 2), entry("staff", 0)]);

test("each guidance entry becomes one card with a question and an explanation, and teacher entries are left out", () => {
  expect(cards.map((c) => c.id)).toEqual(["a", "b", "c"]);
  expect(cards[0].front.en).toBe("Q a");
  expect(cards[0].back.ur).toBe("ج a");
  expect(cardsFromGuidance([entry("a", 1), entry("c", 2)], 2).map((c) => c.id)).toEqual(["c"]);
});

test("everything is due at first; a remembered card moves up and waits, a missed card returns to box 1", () => {
  const now = 1_000_000;
  expect(dueCards(cards, {}, now)).toHaveLength(3);
  let deck = reviewCard({}, "a", true, now);
  expect(deck.a).toEqual({ box: 2, due: now + BOX_DAYS[1] * 86_400_000 });
  expect(dueCards(cards, deck, now).map((c) => c.id)).not.toContain("a");
  deck = reviewCard(deck, "a", false, now);
  expect(deck.a.box).toBe(1);
  expect(dueCards(cards, deck, now + 1).map((c) => c.id)).not.toContain("a");
  expect(dueCards(cards, deck, now + 11 * 60_000).map((c) => c.id)).toContain("a");
});

test("a card cannot move past the top box and saved cards are offered first", () => {
  let deck = {};
  for (let i = 0; i < 9; i++) deck = reviewCard(deck, "a", true, 0);
  expect((deck as Record<string, { box: number }>).a.box).toBe(BOX_DAYS.length);
  expect(dueCards(cards, {}, 5, new Set(["c"]))[0].id).toBe("c");
});

test("recommendations follow later results and viewing alone changes nothing", () => {
  const before = reviewCard({}, "b", false, 0);
  expect(needsRevision(before)).toEqual(["b"]);
  const copy = JSON.stringify(before);
  dueCards(cards, before, 10);
  expect(JSON.stringify(before)).toBe(copy);
  const after = reviewCard(before, "b", true, 1);
  expect(needsRevision(after)).toEqual([]);
});
