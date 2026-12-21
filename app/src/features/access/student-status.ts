/** One shared rule for the label next to each student. Owner: Majid. */
export type StudentStatus =
  "not-started" | "learning" | "pending" | "on-track" | "attention";

/**
 * Lessons first, then quizzes: a student who has started is never shown as "pending" with nothing done,
 * and a quiz result always wins once there is one.
 */
export function studentStatus(
  lessonsDone: number,
  activities: number,
  quiz: number | null | undefined,
  passMark: number,
): StudentStatus {
  if (quiz !== null && quiz !== undefined)
    return quiz >= passMark ? "on-track" : "attention";
  if (lessonsDone === 0 && activities === 0) return "not-started";
  return "learning";
}

export function statusLabel(
  status: StudentStatus,
  t: (en: string, ur: string) => string,
) {
  return {
    "not-started": t("Not started", "شروع نہیں کیا"),
    learning: t("Learning", "سیکھ رہا ہے"),
    pending: t("Quiz pending", "کوئز باقی ہے"),
    "on-track": t("On track", "مناسب پیش رفت"),
    attention: t("Needs attention", "توجہ درکار"),
  }[status];
}
