// Records every answer change and the time spent per item, then builds one assessment record for Progress and Guidance (FR-QUZ-008). Owner: Majid.
export type AnswerChange = { at: number; from: string | null; to: string };
export type ItemRecord = {
  questionId: string;
  concepts: readonly string[];
  finalResponse: string | null;
  changes: AnswerChange[];
  msSpent: number;
};
export type AssessmentRecord = {
  chapter: number;
  attempt: number;
  reason: "student" | "focus-limit";
  submittedAt: number;
  items: ItemRecord[];
};

type Question = { id: string; concepts: readonly string[] };

export function createResponseLog(now: () => number = Date.now) {
  const changes = new Map<string, AnswerChange[]>();
  const spent = new Map<string, number>();
  let viewing: { id: string; since: number } | null = null;

  const settle = () => {
    if (!viewing) return;
    spent.set(viewing.id, (spent.get(viewing.id) ?? 0) + (now() - viewing.since));
    viewing = null;
  };
  return {
    /** The learner is now looking at this item; time since the previous item is credited to it. */
    view(id: string) {
      if (viewing?.id === id) return;
      settle();
      viewing = { id, since: now() };
    },
    /** Stops timing, for example when the quiz is hidden or submitted. */
    pause: settle,
    answer(id: string, option: string) {
      const list = changes.get(id) ?? [];
      const from = list.at(-1)?.to ?? null;
      if (from === option) return;
      changes.set(id, [...list, { at: now(), from, to: option }]);
    },
    build(input: {
      chapter: number;
      attempt: number;
      reason: AssessmentRecord["reason"];
      questions: readonly Question[];
      answers: Readonly<Record<string, string>>;
    }): AssessmentRecord {
      settle();
      return {
        chapter: input.chapter,
        attempt: input.attempt,
        reason: input.reason,
        submittedAt: now(),
        items: input.questions.map((q) => ({
          questionId: q.id,
          concepts: q.concepts,
          finalResponse: input.answers[q.id] ?? null,
          changes: changes.get(q.id) ?? [],
          msSpent: spent.get(q.id) ?? 0,
        })),
      };
    },
  };
}
