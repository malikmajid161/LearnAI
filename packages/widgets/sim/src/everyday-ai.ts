// Computes the existing handwriting, word and recommendation teaching examples. Owner: Khuzaima.
/** Small real models used to make the introductory demonstrations inspectable. */
export function readDigit(
  prototypes: readonly (readonly number[])[],
  pixels: readonly number[],
) {
  if (
    pixels.length !== 64 ||
    pixels.some((p) => !Number.isFinite(p) || p < 0 || p > 16)
  )
    throw new Error("Expected 64 grayscale pixels");
  if (pixels.reduce((s, p) => s + p, 0) < 12) return null;
  let digit: number | null = null,
    distance = Infinity;
  prototypes.forEach((prototype, index) => {
    if (prototype.length !== 64)
      throw new Error("Expected 64-pixel digit prototypes");
    const d = prototype.reduce((sum, p, i) => sum + (p - pixels[i]) ** 2, 0);
    if (d < distance) {
      distance = d;
      digit = index;
    }
  });
  return digit;
}
const words = (sentence: string) =>
  sentence.toLowerCase().match(/[a-z]+/g) ?? [];
/** Suggest Words at this module boundary. */
export function suggestWords(sentences: readonly string[], context: string) {
  const token = words(context).at(-1),
    counts = new Map<string, number>();
  if (!token) return [];
  for (const sentence of sentences) {
    const tokens = words(sentence);
    for (let i = 0; i < tokens.length - 1; i++)
      if (tokens[i] === token)
        counts.set(tokens[i + 1], (counts.get(tokens[i + 1]) ?? 0) + 1);
  }
  return [...counts]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || (a.word < b.word ? -1 : 1));
}
export interface RecommendationItem {
  id: string;
  tags: readonly string[];
}
/** Recommend at this module boundary. */
export function recommend(
  items: readonly RecommendationItem[],
  likedIds: readonly string[],
) {
  const profile = new Map<string, number>();
  for (const item of items)
    if (likedIds.includes(item.id))
      for (const tag of item.tags)
        profile.set(tag, (profile.get(tag) ?? 0) + 1);
  const norm = Math.sqrt([...profile.values()].reduce((s, n) => s + n * n, 0));
  if (!norm) return [];
  return items
    .filter((item) => !likedIds.includes(item.id))
    .map((item) => ({
      id: item.id,
      score:
        item.tags.reduce((sum, tag) => sum + (profile.get(tag) ?? 0), 0) /
        (norm * Math.sqrt(item.tags.length || 1)),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
}
