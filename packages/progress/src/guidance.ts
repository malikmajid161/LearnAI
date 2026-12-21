// Retrieves authored chapter hints and explanations without network access. Owner: Khuzaima.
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
/** Tokens at this module boundary. */
function tokens(value: string) {
  return value
    .toLocaleLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map(
      (word) =>
        (
          ({
            waht: "what",
            wat: "what",
            artifical: "artificial",
            inteligence: "intelligence",
          }) as Record<string, string>
        )[word] ?? word,
    );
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
/** Retrieve Guidance at this module boundary. */
export function retrieveGuidance(
  entries: readonly GuidanceEntry[],
  request: GuidanceRequest,
):
  | { status: "blocked" | "unknown" }
  | { status: "found"; source: string; hint: string; explanation: string } {
  if (request.assessment) return { status: "blocked" };
  const queryTokens = tokens(request.query.slice(0, 400));
  const words = new Set(queryTokens);
  if (!words.size) return { status: "unknown" };
  const normalized = queryTokens.join(" ");
  const filler = new Set(
    "what is a an the explain define please tell me about kya kia hai hia hain mujhe batao samjhao".split(
      " ",
    ),
  );
  const subject = (value: string) =>
    [...new Set(tokens(value).filter((word) => !filler.has(word)))]
      .sort()
      .join(" ");
  const querySubject = subject(request.query.slice(0, 400));
  const ranked = entries
    .filter((entry) => request.allChapters || entry.chapter === request.chapter)
    .map((entry) => {
      const questions = Object.values(entry.question);
      const exact = questions.some(
        (question) => tokens(question).join(" ") === normalized,
      );
      const sameSubject =
        querySubject &&
        questions.some((question) => subject(question) === querySubject);
      // Case variants or repeated aliases must never multiply a topic's score.
      const terms = [
        ...new Set(
          entry.terms.map((term) => tokens(term).join(" ")).filter(Boolean),
        ),
      ];
      const score =
        (exact ? 1000 : sameSubject ? 500 : 0) +
        terms.reduce(
          (sum, term) =>
            sum +
            (` ${normalized} `.includes(` ${term} `)
              ? term.split(" ").length
              : 0),
          0,
        );
      return { entry, score };
    })
    .sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  if (!ranked[0]?.score || ranked[0].score === ranked[1]?.score)
    return { status: "unknown" };
  const entry = ranked[0].entry;
  return {
    status: "found",
    source: entry.id,
    hint: entry.hint[request.lang],
    explanation: entry.explanation[request.lang],
  };
}
