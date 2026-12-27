// Pure text maths for Chapter 8: tokens, next-word counts and a small retrieval ranking. Owner: Majid.
export const announcements = [
  "the library opens at nine",
  "the library opens at nine on monday",
  "the library closes at five",
  "the library is closed on sunday",
  "the library opens at eight on friday",
  "the canteen opens at nine",
  "the canteen closes at two",
  "the library closes at four on friday",
];
/** Splits text into lowercase word tokens. */
export const tokenize = (text: string) => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
/** IDs are handed out by first appearance, so they are labels and carry no meaning. */
export function vocabulary(texts: string[] = announcements): Map<string, number> {
  const ids = new Map<string, number>();
  for (const text of texts) for (const token of tokenize(text)) if (!ids.has(token)) ids.set(token, ids.size);
  return ids;
}
export const toIds = (text: string, vocab = vocabulary()) =>
  tokenize(text).map((token) => {
    const id = vocab.get(token);
    if (id === undefined) throw new Error("unknown_token");
    return id;
  });
/** How often each word follows `word` in the examples. */
export function nextCounts(word: string, texts: string[] = announcements): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const text of texts) {
    const tokens = tokenize(text);
    tokens.forEach((token, i) => {
      if (token === word && tokens[i + 1]) counts[tokens[i + 1]] = (counts[tokens[i + 1]] ?? 0) + 1;
    });
  }
  return counts;
}
export function nextProbabilities(word: string, texts: string[] = announcements) {
  const counts = nextCounts(word, texts),
    total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (!total) throw new Error("no_examples");
  return Object.entries(counts)
    .map(([next, count]) => ({ next, count, probability: count / total }))
    .sort((a, b) => b.count - a.count || a.next.localeCompare(b.next));
}

export const notices = [
  { id: "hours", text: "Library hours: Monday to Thursday 8 to 4. Friday 8 to 12. Closed Saturday and Sunday." },
  { id: "canteen", text: "Canteen menu: samosa, fruit chaat, juice. Open at break time." },
  { id: "lost", text: "Lost and found: report lost items at the school office before 2." },
  { id: "rules", text: "Library rules: borrow up to 2 books for 7 days. Return books on time." },
];
const stop = new Set("the a an does do what when is on at to it of and for in are can i my".split(" "));
export const contentWords = (text: string) => tokenize(text).filter((w) => !stop.has(w));
/** Scores each notice by the number of distinct question words it shares. */
export function retrieve(query: string, docs = notices) {
  const words = new Set(contentWords(query));
  return docs
    .map((doc) => ({ id: doc.id, score: [...words].filter((w) => new Set(tokenize(doc.text)).has(w)).length }))
    .sort((a, b) => b.score - a.score);
}
/** Answer only when one notice clearly matches; otherwise ask which one is meant. */
export function decide(query: string, docs = notices): { action: "answer" | "clarify"; source?: string } {
  const [first, second] = retrieve(query, docs);
  return first.score >= 2 && first.score > second.score ? { action: "answer", source: first.id } : { action: "clarify" };
}
/** Words of a claim that the source never mentions. */
export function unsupportedWords(claim: string, source: string) {
  const known = new Set(tokenize(source));
  return contentWords(claim).filter((w) => !known.has(w));
}
