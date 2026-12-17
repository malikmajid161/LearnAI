// Tasks implementation. Owner: Majid.
import bank from "../../quiz/tasks.json";
import { rotateByGroup } from "../../../../packages/quiz/src/retake-policy";
export type Task = (typeof bank)[number];
export const tasks = bank;
/** Hash at this module boundary. */
function hash(text: string) {
  let value = 2166136261;
  for (const char of text)
    value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return value >>> 0;
}
/** Select Tasks at this module boundary. */
export function selectTasks(scope: string, attempt: number) {
  const pool =
    scope === "chapter" ? tasks : tasks.filter((q) => q.lesson === scope);
  const ordered = [...pool].sort(
    (a, b) => hash(`${attempt}:${a.id}`) - hash(`${attempt}:${b.id}`),
  );
  // Chapter attempts take 3 of the 4 tasks per lesson and difficulty; a retake swaps them.
  const chosen =
    scope === "chapter"
      ? new Set(rotateByGroup(pool, attempt, (q) => `${q.lesson}:${q.difficulty}`, () => 3))
      : new Set(pool);
  return ["easy", "medium", "hard"].flatMap((d) =>
    ordered.filter((q) => q.difficulty === d && chosen.has(q)),
  );
}
/** Task Points at this module boundary. */
export function taskPoints(task: Task, answer: string[] = []) {
  return task.answer.reduce(
    (n, value, i) => n + (answer[i] === value ? 1 : 0),
    0,
  );
}
/** Score Tasks at this module boundary. */
export function scoreTasks(
  selected: Task[],
  answers: Record<string, string[]>,
) {
  let points = 0,
    available = 0;
  const concepts: Record<string, { correct: number; total: number }> = {};
  for (const q of selected) {
    const correct = taskPoints(q, answers[q.id]);
    points += correct;
    available += q.answer.length;
    const c = concepts[q.concept] ?? { correct: 0, total: 0 };
    c.correct += correct;
    c.total += q.answer.length;
    concepts[q.concept] = c;
  }
  return {
    points,
    available,
    raw: available ? points / available : 0,
    concepts,
  };
}
