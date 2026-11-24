/** Local curated retrieval, not a generative model. No storage or network. */
export interface GuidanceEntry {
  id: string;
  chapter: number;
  terms: string[];
  question: { en: string; ur: string };
  hint: { en: string; ur: string };
  explanation: { en: string; ur: string };
}
export interface GuidanceRequest {
  query: string;
  lang: "en" | "ur";
  chapter: number;
  assessment: boolean;
  allChapters?: boolean;
}
function tokens(value: string) {
  return value
    .toLocaleLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}
/** A small offline heuristic; no question text leaves the device. */
export function questionLanguage(query: string): "en" | "ur" {
  const words = tokens(query);
  if (/[\u0600-\u06ff]/u.test(query)) return "ur";
  const roman = new Set(
    "kya kia kaise kesay kese kyun kyu hai hain hein hia hota hoti hotay nahi nai nahin mujhe mera meri samjhao samjha batao btao sikhta seekhta seekhte karta karti karte farq aur aap apka kaisay matlab misaal misal ghalat sahi".split(
      " ",
    ),
  );
  return words.some((word) => roman.has(word)) ? "ur" : "en";
}
export function retrieveGuidance(
  entries: readonly GuidanceEntry[],
  request: GuidanceRequest,
):
  | { status: "blocked" | "unknown" }
  | { status: "found"; source: string; hint: string; explanation: string } {
  if (request.assessment) return { status: "blocked" };
  const words = new Set(tokens(request.query.slice(0, 400)));
  if (!words.size) return { status: "unknown" };
  const normalized = tokens(request.query.slice(0, 400)).join(" ");
  const ranked = entries
    .filter((entry) => request.allChapters || entry.chapter === request.chapter)
    .map((entry) => ({
      entry,
      score:
        (Object.values(entry.question).some(
          (question) => tokens(question).join(" ") === normalized,
        )
          ? 1000
          : 0) +
        entry.terms.reduce(
          (sum, term) =>
            sum +
            (tokens(term).every((word) => words.has(word))
              ? tokens(term).length
              : 0),
          0,
        ),
    }))
    .sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  if (!ranked[0]?.score) return { status: "unknown" };
  const entry = ranked[0].entry;
  return {
    status: "found",
    source: entry.id,
    hint: entry.hint[request.lang],
    explanation: entry.explanation[request.lang],
  };
}
