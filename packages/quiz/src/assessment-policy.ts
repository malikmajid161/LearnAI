// Applies assessment attempts, deadlines and coverage rules without persistence. Owner: Majid.
import constants from "../../../contracts/constants.json";

export interface AssessmentItem {
  id: string;
  concept: string;
  difficulty: "easy" | "medium" | "hard";
  optionIds: readonly string[];
  correctOptionId: string;
}
export interface CoverageQuota {
  concept: string;
  difficulty: AssessmentItem["difficulty"];
  count: number;
}
export interface ResponseChange {
  itemId: string;
  previous: string | null;
  response: string;
  elapsedMs: number;
}
export interface AssessmentOutcome {
  mode: "practice" | "scored" | "completion";
  correct: number;
  available: number;
  actualScore: number;
  awardedScore: number;
  passed: boolean;
  reason: "student" | "timeout";
  submittedAt: number;
}
export interface AssessmentSession {
  id: string;
  number: number;
  mode: AssessmentOutcome["mode"];
  startedAt: number;
  deadline: number | null;
  items: readonly AssessmentItem[];
  responses: Readonly<Record<string, string>>;
  changes: readonly ResponseChange[];
  outcome: AssessmentOutcome | null;
}

/** Seeded Fisher–Yates gives reproducible item order without mutating the bank. */
function shuffled<T>(items: readonly T[], seed: number): T[] {
  let state = seed >>> 0;
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 4294967296) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Reject unusable banks before a student can enter an assessment. */
function validateItems(items: readonly AssessmentItem[]) {
  if (
    !items.length ||
    new Set(items.map((item) => item.id)).size !== items.length
  )
    throw new Error("invalid_assessment_bank");
  for (const item of items) {
    if (
      !item.id ||
      !item.concept ||
      !["easy", "medium", "hard"].includes(item.difficulty) ||
      item.optionIds.length < 2 ||
      item.optionIds.some((id) => !id) ||
      new Set(item.optionIds).size !== item.optionIds.length ||
      !item.optionIds.includes(item.correctOptionId)
    )
      throw new Error("invalid_assessment_item");
  }
}

/** Keep concept/difficulty coverage, using fresh items before any exhausted-group repeat. */
export function selectAssessmentItems(
  bank: readonly AssessmentItem[],
  quotas: readonly CoverageQuota[],
  usedIds: readonly string[],
  seed: number,
) {
  validateItems(bank);
  const used = new Set(usedIds),
    selected: AssessmentItem[] = [],
    groups = new Set<string>();
  if (!quotas.length) throw new Error("empty_assessment_coverage");
  for (const quota of quotas) {
    const key = `${quota.concept}:${quota.difficulty}`;
    if (groups.has(key) || !Number.isInteger(quota.count) || quota.count < 1)
      throw new Error("invalid_assessment_coverage");
    groups.add(key);
    const pool = shuffled(
      bank.filter(
        (item) =>
          item.concept === quota.concept &&
          item.difficulty === quota.difficulty,
      ),
      seed + selected.length,
    );
    if (pool.length < quota.count)
      throw new Error("insufficient_assessment_coverage");
    const fresh = pool.filter((item) => !used.has(item.id));
    const repeated = pool.filter((item) => used.has(item.id));
    selected.push(...[...fresh, ...repeated].slice(0, quota.count));
  }
  const freshCount = selected.filter((item) => !used.has(item.id)).length;
  return {
    items: shuffled(selected, seed),
    freshCount,
    replacementTargetMet: freshCount >= Math.ceil(selected.length / 3),
  };
}

/** Start an attempt using supplied history/time; the Progress provider owns that history. */
export function startAssessment(input: {
  id: string;
  scope: "practice" | "chapter";
  items: readonly AssessmentItem[];
  history: readonly AssessmentOutcome[];
  now: number;
  durationMs?: number;
}): AssessmentSession {
  validateItems(input.items);
  if (!input.id || !Number.isFinite(input.now))
    throw new Error("invalid_assessment_start");
  const scored = input.history.filter((result) => result.mode === "scored");
  const chapterHistory = input.history.filter(
    (result) => result.mode !== "practice",
  );
  if (
    input.scope === "chapter" &&
    chapterHistory.some((result) => result.passed)
  )
    throw new Error("chapter_already_passed");
  const mode =
    input.scope === "practice"
      ? "practice"
      : scored.length < 3
        ? "scored"
        : "completion";
  if (
    mode !== "practice" &&
    (!Number.isFinite(input.durationMs) || input.durationMs! <= 0)
  )
    throw new Error("invalid_assessment_duration");
  return {
    id: input.id,
    number:
      mode === "practice"
        ? input.history.filter((r) => r.mode === "practice").length + 1
        : mode === "completion"
          ? 4
          : scored.length + 1,
    mode,
    startedAt: input.now,
    deadline: mode === "practice" ? null : input.now + input.durationMs!,
    items: input.items.map((item) => ({
      ...item,
      optionIds: [...item.optionIds],
    })),
    responses: {},
    changes: [],
    outcome: null,
  };
}

/** Derive remaining time from the original deadline, including after interruption. */
export function assessmentTimeRemaining(
  session: AssessmentSession,
  now: number,
): number | null {
  if (!Number.isFinite(now)) throw new Error("invalid_assessment_time");
  return session.deadline === null ? null : Math.max(0, session.deadline - now);
}

/** Keep every actual response change; invalid/late/submitted changes do not alter state. */
export function changeAssessmentResponse(
  session: AssessmentSession,
  itemId: string,
  response: string,
  now: number,
): AssessmentSession {
  const remaining = assessmentTimeRemaining(session, now);
  if (session.outcome || remaining === 0) return session;
  if (
    now < session.startedAt ||
    now < session.startedAt + (session.changes.at(-1)?.elapsedMs ?? 0)
  )
    throw new Error("nonmonotonic_assessment_time");
  const item = session.items.find((candidate) => candidate.id === itemId);
  if (!item?.optionIds.includes(response))
    throw new Error("invalid_assessment_response");
  const previous = session.responses[itemId] ?? null;
  if (previous === response) return session;
  return {
    ...session,
    responses: { ...session.responses, [itemId]: response },
    changes: [
      ...session.changes,
      { itemId, previous, response, elapsedMs: now - session.startedAt },
    ],
  };
}

/** Submit once; completion credit stays separate from the marks earned by responses. */
export function submitAssessment(
  session: AssessmentSession,
  now: number,
): AssessmentSession {
  if (session.outcome) return session;
  const remaining = assessmentTimeRemaining(session, now);
  if (
    now < session.startedAt ||
    now < session.startedAt + (session.changes.at(-1)?.elapsedMs ?? 0)
  )
    throw new Error("nonmonotonic_assessment_time");
  const complete = session.items.every((item) =>
    item.optionIds.includes(session.responses[item.id]),
  );
  if (!complete && remaining !== 0) throw new Error("incomplete_assessment");
  const correct = session.items.filter(
    (item) => session.responses[item.id] === item.correctOptionId,
  ).length;
  const actualScore = correct / session.items.length;
  const awardedScore =
    session.mode === "practice"
      ? 0
      : session.mode === "completion"
        ? complete
          ? constants.PASS_THRESHOLD
          : 0
        : actualScore;
  return {
    ...session,
    outcome: {
      mode: session.mode,
      correct,
      available: session.items.length,
      actualScore,
      awardedScore,
      passed:
        session.mode !== "practice" &&
        (session.mode === "completion"
          ? complete
          : actualScore >= constants.PASS_THRESHOLD),
      reason: remaining === 0 ? "timeout" : "student",
      submittedAt: now,
    },
  };
}
