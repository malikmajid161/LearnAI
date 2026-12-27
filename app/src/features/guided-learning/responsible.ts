// Pure maths for Chapter 10 using constructed example data: group accuracy, personal data finding and evidence confidence. Owner: Majid.
export type Result = { group: string; correct: boolean };
/** Constructed leaf-photo test: sunny-morning photos and shaded-evening photos. */
export const leafBefore: Result[] = [
  ...Array.from({ length: 20 }, (_, i) => ({ group: "sunny", correct: i < 18 })),
  ...Array.from({ length: 10 }, (_, i) => ({ group: "shade", correct: i < 5 })),
];
/** The same test after adding shaded photos to the training examples. */
export const leafAfter: Result[] = [
  ...Array.from({ length: 20 }, (_, i) => ({ group: "sunny", correct: i < 18 })),
  ...Array.from({ length: 10 }, (_, i) => ({ group: "shade", correct: i < 8 })),
];
export function accuracy(results: Result[], group?: string): number {
  const rows = group ? results.filter((r) => r.group === group) : results;
  if (!rows.length) throw new Error("no_results");
  return rows.filter((r) => r.correct).length / rows.length;
}
export const counts = (results: Result[], group: string) => ({
  correct: results.filter((r) => r.group === group && r.correct).length,
  total: results.filter((r) => r.group === group).length,
});
export const groupGap = (results: Result[]) => Math.abs(accuracy(results, "sunny") - accuracy(results, "shade"));

export const fictionalRecord = "Hira Malik, Class 9B, roll no 4471, phone 0300-1234567, wants a poster for the science fair";
const names = ["Hira Malik"];
export type Detail = { kind: "name" | "class" | "roll number" | "phone"; text: string };
/** Finds fictional personal details in a request. */
export function findPersonalData(text: string): Detail[] {
  const out: Detail[] = [];
  for (const n of names) if (text.includes(n)) out.push({ kind: "name", text: n });
  for (const m of text.match(/Class \d+[A-Z]/g) ?? []) out.push({ kind: "class", text: m });
  for (const m of text.match(/roll no \d+/g) ?? []) out.push({ kind: "roll number", text: m });
  for (const m of text.match(/(?:phone )?\b\d{4}[- ]?\d{7}\b/g) ?? []) out.push({ kind: "phone", text: m });
  return out;
}
export function removePersonalData(text: string): string {
  return findPersonalData(text)
    .reduce((acc, d) => acc.split(d.text).join(""), text)
    .replace(/(,\s*)+/g, ", ")
    .replace(/^,\s*|,\s*$/g, "")
    .replace(/,\s*,/g, ",")
    .trim();
}

export type Evidence = { source: "unknown" | "official"; dated: boolean; confirmations: number };
/** Points for checks that were actually made; this is a teaching aid, not proof. */
export function confidencePoints(e: Evidence): number {
  return (e.source === "official" ? 2 : 0) + (e.dated ? 1 : 0) + Math.min(2, e.confirmations);
}
export function confidenceLevel(e: Evidence): "low" | "medium" | "high" {
  const p = confidencePoints(e);
  return p >= 4 ? "high" : p >= 2 ? "medium" : "low";
}
export const shared: Evidence = { source: "unknown", dated: false, confirmations: 0 };
export const checked: Evidence = { source: "official", dated: true, confirmations: 1 };
