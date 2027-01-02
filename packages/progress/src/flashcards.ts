// Revision flashcards and a simple spaced-review schedule (FR-PRG-007/008/009). No storage, no network.
import type { GuidanceEntry } from "./guidance";

export type Card = {
  id: string;
  chapter: number;
  front: { en: string; ur: string };
  back: { en: string; ur: string };
};
/** Leitner boxes: a card moves up when remembered after the answer was revealed, and back to box 1 otherwise. */
export type CardState = { box: number; due: number };
export type Deck = Record<string, CardState>;

/** Waiting time per box in days; box 1 is ten minutes so a missed card comes back in the same sitting, not at once. */
export const BOX_DAYS = [10 / 1440, 1, 3, 7, 14] as const;
const DAY = 86_400_000;

/** One card per authored guidance entry: the question is the front, the explanation is the back. */
export function cardsFromGuidance(entries: readonly GuidanceEntry[], chapter?: number): Card[] {
  return entries
    .filter((entry) => entry.chapter > 0 && (chapter === undefined || entry.chapter === chapter))
    .map((entry) => ({ id: entry.id, chapter: entry.chapter, front: entry.question, back: entry.explanation }));
}

/** Cards that were never reviewed, or whose review date has come. Saved cards are listed first. */
export function dueCards(cards: readonly Card[], deck: Deck, now: number, saved: ReadonlySet<string> = new Set()): Card[] {
  return cards
    .filter((card) => (deck[card.id]?.due ?? 0) <= now)
    .sort((a, b) => Number(saved.has(b.id)) - Number(saved.has(a.id)) || (deck[a.id]?.box ?? 0) - (deck[b.id]?.box ?? 0));
}

/**
 * Record a review. Only a deliberate answer changes the schedule: looking at a card, or a recommendation,
 * never counts as understanding (FR-PRG-009), so there is no "viewed" operation here at all.
 */
export function reviewCard(deck: Deck, id: string, remembered: boolean, now: number): Deck {
  const box = remembered ? Math.min(BOX_DAYS.length, (deck[id]?.box ?? 1) + 1) : 1;
  return { ...deck, [id]: { box, due: now + BOX_DAYS[box - 1] * DAY } };
}

/** Concepts to revise: cards the learner has missed at least once and not yet moved past box 2. */
export function needsRevision(deck: Deck): string[] {
  return Object.entries(deck)
    .filter(([, state]) => state.box <= 1)
    .map(([id]) => id);
}
