export type Topic = "sport" | "science" | "art";
export type LocalText = { en: string; ur: string };
export const topics: { id: Topic; name: LocalText }[] = [
  { id: "sport", name: { en: "Sport", ur: "کھیل" } },
  { id: "science", name: { en: "Science", ur: "سائنس" } },
  { id: "art", name: { en: "Art", ur: "آرٹ" } },
];
export const videos: { id: string; topic: Topic; title: LocalText }[] = [
  {
    id: "cricket",
    topic: "sport",
    title: { en: "Cricket basics", ur: "کرکٹ کی بنیادی باتیں" },
  },
  {
    id: "moon",
    topic: "science",
    title: { en: "Meet the Moon", ur: "چاند کو جانیں" },
  },
  {
    id: "paint",
    topic: "art",
    title: { en: "Mix your colours", ur: "اپنے رنگ ملائیں" },
  },
];
export const suggestions: { id: string; topic: Topic; title: LocalText }[] = [
  {
    id: "football",
    topic: "sport",
    title: { en: "Learn a football trick", ur: "فٹ بال کا ہنر سیکھیں" },
  },
  {
    id: "saturn",
    topic: "science",
    title: { en: "Why Saturn has rings", ur: "زحل کے گرد حلقے کیوں ہیں؟" },
  },
  {
    id: "draw",
    topic: "art",
    title: { en: "Draw a colourful bird", ur: "رنگین پرندہ بنائیں" },
  },
];

/** Small content-based recommender. Estimate interests from example viewing history.
 * Scores are topic frequencies, not probabilities of liking the suggested video.
 * Ties share first place; no arbitrary winner is presented as an AI decision.
 */
export function recommend(history: readonly string[]) {
  const examples = history.flatMap((id) =>
    videos.filter((video) => video.id === id),
  );
  if (!examples.length) return null;
  const counts: Record<Topic, number> = { sport: 0, science: 0, art: 0 };
  for (const example of examples) counts[example.topic]++;
  const scores = suggestions.map((item) => ({
    ...item,
    score: counts[item.topic] / examples.length,
  }));
  const highest = Math.max(...scores.map((item) => item.score));
  return {
    counts,
    total: examples.length,
    scores,
    best: scores.filter((item) => item.score === highest),
  };
}
