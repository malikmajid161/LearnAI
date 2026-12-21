export type Text = { en: string; ur: string };
export type MixedTask = {
  id: string;
  kind: "order" | "sort" | "number" | "short";
  stem: Text;
  explanation: Text;
  options?: { id: string; text: Text }[];
  items?: Text[];
  answer: string[];
  accepted?: string[];
  visual?: { caption: Text; values: number[]; labels: Text[] };
};
export function normalizeAnswer(value: string) {
  return value
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase()
    .replace(/[۰-۹٠-٩]/g, (char) =>
      String(char.charCodeAt(0) - (char >= "۰" ? 1776 : 1632)),
    )
    .replace(/[.!؟?،,۔]/g, "")
    .replace(/\s+/g, " ");
}
export function taskScore(task: MixedTask, response: string[] = []) {
  if (task.kind === "short")
    return Number(
      [...(task.accepted ?? []), ...task.answer].some(
        (answer) =>
          normalizeAnswer(answer) === normalizeAnswer(response[0] ?? ""),
      ),
    );
  if (task.kind === "number") {
    const raw = (response[0] ?? "")
      .trim()
      .replace(/[۰-۹٠-٩]/g, (char) =>
        String(char.charCodeAt(0) - (char >= "۰" ? 1776 : 1632)),
      )
      .replace("٫", ".");
    return Number(
      raw !== "" &&
        Number.isFinite(Number(raw)) &&
        Math.abs(Number(raw) - Number(task.answer[0])) < 0.0001,
    );
  }
  return task.answer.reduce(
    (sum, answer, i) => sum + Number(response[i] === answer),
    0,
  );
}
