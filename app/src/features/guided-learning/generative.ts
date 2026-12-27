// Pure maths for Chapter 9: a seeded text sampler, a fact check, a prompt rubric and a draft check. Owner: Majid.
export const eventLines = [
  "the science fair starts on thursday at ten",
  "the science fair is in the main hall",
  "the sports day starts on friday at nine",
  "the sports day is on the school ground",
  "the book fair starts on monday at eight",
  "the book fair is in the library",
];
const END = "<end>";
/** Deterministic random numbers so the same seed always gives the same line. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function followers(lines: string[]) {
  const map = new Map<string, string[]>();
  for (const line of lines) {
    const words = ["", ...line.split(" "), END];
    for (let i = 1; i + 1 < words.length; i++) {
      // the first word is chosen from one word of context, every later word from two
      const key = i === 1 ? words[1] : words[i - 1] + " " + words[i];
      map.set(key, [...(map.get(key) ?? []), words[i + 1]]);
    }
  }
  return map;
}
/** Samples one new line from the two-word patterns of the examples. */
export function generate(seed: number, lines: string[] = eventLines): string {
  const next = followers(lines),
    random = seeded(seed),
    out = ["the"];
  for (let i = 0; i < 20; i++) {
    const key = out.length === 1 ? out[0] : out.slice(-2).join(" "),
      options = next.get(key);
    if (!options) break;
    const pick = options[Math.floor(random() * options.length)];
    if (pick === END) break;
    out.push(pick);
  }
  return out.join(" ");
}
export const factCard = { event: "science fair", day: "thursday", time: "ten", place: "main hall" };
/** Which facts in a generated line disagree with the fact card. */
export function factProblems(line: string, card = factCard): string[] {
  const problems: string[] = [];
  const events = ["science fair", "sports day", "book fair"];
  for (const e of events) if (line.includes(e) && e !== card.event) problems.push("event");
  for (const d of ["monday", "thursday", "friday"]) if (line.includes(d) && d !== card.day) problems.push("day");
  for (const t of ["eight", "nine", "ten"]) if (line.split(" ").includes(t) && t !== card.time) problems.push("time");
  if (line.includes("library") || line.includes("school ground")) problems.push("place");
  return problems;
}

export const promptSteps = [
  "make a poster",
  "make a poster for class 9 students",
  "make a poster for class 9 students to invite them to the science fair",
  "make an a4 portrait poster with a title and three short lines for class 9 students to invite them to the science fair",
  "make an a4 portrait poster with a title and three short lines for class 9 students to invite them to the science fair, under 30 words and no student names",
];
const rubric: Record<string, RegExp> = {
  audience: /\b(students|parents|class \d+)\b/,
  purpose: /\b(invite|announce|advertise|remind)\b/,
  format: /\b(a4|portrait|landscape|title|short lines?)\b/,
  constraints: /\b(under \d+ words|no [a-z ]*names|no more than)\b/,
};
/** Which parts of the brief the prompt states. This checks the prompt, not any generated result. */
export function promptChecks(prompt: string) {
  const text = prompt.toLowerCase();
  return Object.fromEntries(Object.entries(rubric).map(([k, re]) => [k, re.test(text)])) as Record<keyof typeof rubric, boolean>;
}
export const promptScore = (prompt: string) => Object.values(promptChecks(prompt)).filter(Boolean).length;
/** Phone numbers and emails that should not be put into a prompt. */
export function privateDetails(prompt: string): string[] {
  return [...(prompt.match(/\b\d{4}[- ]?\d{7}\b/g) ?? []), ...(prompt.match(/[\w.]+@[\w.]+\.\w+/g) ?? [])];
}

export const brief = { event: "science fair", day: "thursday", time: "10 am", place: "main hall" };
/** Fields in a draft invitation that are missing from, or contradict, the brief. */
export function draftProblems(draft: string, b = brief): string[] {
  const text = draft.toLowerCase(),
    out: string[] = [];
  if (!text.includes(b.event)) out.push("event");
  if (!text.includes(b.day)) out.push("day");
  if (!text.includes(b.time)) out.push("time");
  if (!text.includes(b.place)) out.push("place");
  if (/\bfree entry\b|\bprize\b|\bfree\b/.test(text)) out.push("unsupported claim");
  return out;
}
