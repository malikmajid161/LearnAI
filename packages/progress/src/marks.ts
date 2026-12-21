// Turns saved quiz attempts into the figures shown on the My Marks page. Owner: Majid.
export type MarkAttempt = { score: number; at: number };
export type ChapterMark = {
  best: number | null;
  attempts: number;
  status: "not-tried" | "passed" | "not-passed";
  history: MarkAttempt[];
};

const valid = (a: MarkAttempt) =>
  Number.isFinite(a.score) && a.score >= 0 && a.score <= 1 && Number.isFinite(a.at);

export function chapterMark(
  saved: readonly MarkAttempt[],
  options: {
    passMark: number;
    /** A pass recorded by Progress, even if its score was not kept. */
    recordedPass?: boolean;
    /** Summary kept by builds that did not store every attempt. */
    summary?: { best: number; attempts: number };
  },
): ChapterMark {
  const history = saved.filter(valid).sort((a, b) => b.at - a.at);
  const scores = history.map((a) => a.score);
  if (options.summary) scores.push(options.summary.best);
  const best = scores.length ? Math.max(...scores) : null;
  const attempts = Math.max(history.length, options.summary?.attempts ?? 0);
  const passed = options.recordedPass || (best !== null && best >= options.passMark);
  return {
    best,
    attempts,
    history,
    status: passed ? "passed" : attempts ? "not-passed" : "not-tried",
  };
}
