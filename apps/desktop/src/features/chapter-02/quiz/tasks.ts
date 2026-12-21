// Tasks implementation. Owner: Majid.
import bank from "../../../../../../content/chapters/ch02_data_the_fuel_of_ai/quiz/tasks.json";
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
  const count = scope === "chapter" ? 8 : 4;
  return ["easy", "medium", "hard"].flatMap((d) =>
    ordered.filter((q) => q.difficulty === d).slice(0, count),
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
