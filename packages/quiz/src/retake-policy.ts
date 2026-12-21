// Decides when a failed chapter quiz may be taken again and which questions it uses. Owner: Majid.
import constants from "../../../contracts/constants.json";

export type ScoredAt = { score: number; at: number };
export type RetakeState = {
  /** Failed attempts since the chapter was last passed. */
  fails: number;
  /** Lesson practice quizzes that must be passed before the next attempt. */
  needed: number;
  /** How many of those have been passed since the last failed attempt. */
  done: number;
  blocked: boolean;
  needsTeacher: boolean;
  /** Lessons still worth practising, weakest first. */
  suggested: string[];
};

export const TEACHER_AFTER = 3;

export function retakeState(input: {
  attempts: readonly ScoredAt[];
  lessons: readonly string[];
  practice: (lesson: string) => ScoredAt | undefined;
  passed: boolean;
  passMark?: number;
}): RetakeState {
  const passMark = input.passMark ?? constants.PASS_THRESHOLD;
  const ordered = [...input.attempts].sort((a, b) => a.at - b.at);
  const passed = input.passed || ordered.some((a) => a.score >= passMark);
  const fails = passed ? 0 : ordered.length;
  if (!fails)
    return { fails: 0, needed: 0, done: 0, blocked: false, needsTeacher: false, suggested: [] };
  const lastFail = ordered[ordered.length - 1].at;
  const cleared = (lesson: string) => {
    const result = input.practice(lesson);
    return Boolean(result && result.at > lastFail && result.score >= passMark);
  };
  const needed = Math.min(fails, input.lessons.length);
  const done = input.lessons.filter(cleared).length;
  const suggested = input.lessons
    .filter((lesson) => !cleared(lesson))
    .sort((a, b) => (input.practice(a)?.score ?? -1) - (input.practice(b)?.score ?? -1));
  return {
    fails,
    needed,
    done: Math.min(done, needed),
    blocked: done < needed,
    needsTeacher: fails >= TEACHER_AFTER,
    suggested,
  };
}

/**
 * Pick `count` items from each group, moving the window on with every attempt,
 * so a retake swaps questions while each group keeps the same size.
 */
export function rotateByGroup<T>(
  items: readonly T[],
  attempt: number,
  group: (item: T) => string,
  count: (size: number, key: string) => number,
): T[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = group(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  const picked = new Set<T>();
  for (const [key, pool] of groups) {
    const take = Math.min(pool.length, Math.max(1, count(pool.length, key)));
    const start = (Math.max(0, attempt - 1) * Math.max(1, pool.length - take)) % pool.length;
    for (let i = 0; i < take; i++) picked.add(pool[(start + i) % pool.length]);
  }
  return items.filter((item) => picked.has(item));
}
