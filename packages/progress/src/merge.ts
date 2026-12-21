// Combines one student's saved progress from two devices without losing work. Owner: Majid.
export type ProgressData = Record<string, string>;

function parse(value: string): any {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}
const ratio = (r: { correct: number; total: number }) => r.correct / r.total;

function mergeValue(key: string, a: string, b: string): string {
  if (a === b) return a;
  const x = parse(a),
    y = parse(b);
  if (!x || typeof x !== "object") return b;
  if (!y || typeof y !== "object") return a;
  if (key === "ch1.quiz" && x.best && y.best && x.last && y.last)
    return JSON.stringify({
      best: ratio(x.best) >= ratio(y.best) ? x.best : y.best,
      last: Date.parse(x.last.at) >= Date.parse(y.last.at) ? x.last : y.last,
      attempts: Math.max(x.attempts, y.attempts),
    });
  if (key === "ch2" && Array.isArray(x.attempts) && Array.isArray(y.attempts)) {
    const attempts = new Map<string, any>();
    for (const item of [...x.attempts, ...y.attempts]) attempts.set(item.id, item);
    const sections: Record<string, number[]> = {};
    for (const source of [x.sections ?? {}, y.sections ?? {}])
      for (const [lesson, done] of Object.entries(source as Record<string, number[]>))
        sections[lesson] = [...new Set([...(sections[lesson] ?? []), ...done])].sort(
          (m, n) => m - n,
        );
    const activities: Record<string, boolean> = { ...x.activities };
    for (const [id, done] of Object.entries(y.activities ?? {}))
      activities[id] = Boolean(activities[id] || done);
    return JSON.stringify({
      attempts: [...attempts.values()].sort(
        (m, n) => Date.parse(m.submittedAt) - Date.parse(n.submittedAt),
      ),
      sections,
      activities,
    });
  }
  if (typeof x.at === "number" && typeof y.at === "number") return x.at >= y.at ? a : b;
  return b;
}

/** Union of both sides; a key present on only one device is always kept. */
export function mergeProgress(local: ProgressData, remote: ProgressData): ProgressData {
  const result: ProgressData = { ...remote };
  for (const [key, value] of Object.entries(local))
    result[key] = key in remote ? mergeValue(key, value, remote[key]) : value;
  return result;
}
