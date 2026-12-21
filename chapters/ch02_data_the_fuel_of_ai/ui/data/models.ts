// Computes Chapter 2 evidence statistics and nearest-example predictions. Owner: Majid.
export interface Sample {
  id: string;
  x: number | null;
  y: number | null;
  label: string;
  group: string;
}
export const recycling: Sample[] = [
  { id: "b1", x: 2, y: 8, label: "bottle", group: "collection" },
  { id: "b2", x: 3, y: 7, label: "bottle", group: "collection" },
  { id: "c1", x: 8, y: 3, label: "can", group: "collection" },
  { id: "c2", x: 7, y: 2, label: "can", group: "collection" },
];
export const containers: Sample[] = [
  { id: "new-b", x: 2.5, y: 7.5, label: "bottle", group: "test" },
  { id: "new-c", x: 7.5, y: 2.5, label: "can", group: "test" },
];
export const garden: Sample[] = [
  { id: "sun-h1", x: 2, y: 2, label: "healthy", group: "sun" },
  { id: "sun-h2", x: 3, y: 2, label: "healthy", group: "sun" },
  { id: "sun-d1", x: 8, y: 2, label: "damaged", group: "sun" },
  { id: "sun-d2", x: 9, y: 3, label: "damaged", group: "sun" },
  { id: "shade-h1", x: 8, y: 8, label: "healthy", group: "shade" },
  { id: "shade-h2", x: 9, y: 9, label: "healthy", group: "shade" },
  { id: "shade-d1", x: 2, y: 8, label: "damaged", group: "shade" },
  { id: "shade-d2", x: 3, y: 9, label: "damaged", group: "shade" },
];
export const gardenTest: Sample[] = [
  { id: "t1", x: 2.5, y: 2, label: "healthy", group: "sun" },
  { id: "t2", x: 8.5, y: 2.5, label: "damaged", group: "sun" },
  { id: "t3", x: 8.5, y: 8.5, label: "healthy", group: "shade" },
  { id: "t4", x: 2.5, y: 8.5, label: "damaged", group: "shade" },
];
/** Inspect at this module boundary. */
export function inspect(rows: readonly Sample[]) {
  const seen = new Set<string>();
  let missing = 0,
    duplicates = 0;
  const usable = rows.filter((r) => {
    if (
      r.x === null ||
      r.y === null ||
      !Number.isFinite(r.x) ||
      !Number.isFinite(r.y)
    ) {
      missing++;
      return false;
    }
    const key = JSON.stringify([r.id, r.x, r.y, r.label, r.group]);
    if (seen.has(key)) {
      duplicates++;
      return false;
    }
    seen.add(key);
    return true;
  });
  return {
    usable,
    missing,
    duplicates,
    counts: usable.reduce<Record<string, number>>(
      (c, r) => ((c[r.label] = (c[r.label] ?? 0) + 1), c),
      {},
    ),
  };
}
/** Predict at this module boundary. */
export function predict(rows: readonly Sample[], x: number, y: number) {
  if (!Number.isFinite(x) || !Number.isFinite(y))
    return { label: "unknown", nearest: null, distance: null };
  const ranked = inspect(rows)
    .usable.map((r) => ({ row: r, distance: Math.hypot(r.x! - x, r.y! - y) }))
    .sort(
      (a, b) => a.distance - b.distance || a.row.id.localeCompare(b.row.id),
    );
  const best = ranked[0];
  return best
    ? { label: best.row.label, nearest: best.row.id, distance: best.distance }
    : { label: "unknown", nearest: null, distance: null };
}
/** Evaluate at this module boundary. */
export function evaluate(rows: readonly Sample[], test: readonly Sample[]) {
  const valid = test.filter((r) => r.x !== null && r.y !== null);
  const predictions = valid.map((r) => ({
    ...r,
    predicted: predict(rows, r.x!, r.y!).label,
  }));
  const groups = Object.fromEntries(
    [...new Set(valid.map((r) => r.group))].map((g) => {
      const a = predictions.filter((r) => r.group === g);
      return [
        g,
        {
          correct: a.filter((r) => r.label === r.predicted).length,
          total: a.length,
        },
      ];
    }),
  );
  return {
    correct: predictions.filter((r) => r.label === r.predicted).length,
    total: valid.length,
    groups,
    predictions,
  };
}
/** Quality Rows at this module boundary. */
export function qualityRows(mode: string): Sample[] {
  const rows = (
    mode === "coverage" ? garden : garden.filter((r) => r.group === "sun")
  ).map((r) => ({ ...r }));
  if (mode === "missing") rows[0].x = null;
  if (mode === "duplicate") rows.push({ ...rows[0] });
  if (mode === "wrong") rows[0].label = "damaged";
  return rows;
}
export const characterCount = (text: string) => Array.from(text).length;
export const pixels = (side: number) => Math.max(1, Math.round(side)) ** 2;
export const attendanceTotal = (counts: readonly number[]) =>
  counts.reduce((a, b) => a + (Number.isFinite(b) ? Math.max(0, b) : 0), 0);
