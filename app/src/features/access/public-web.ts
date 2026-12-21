import type { AccessSession } from "./preview-access";

export const PUBLIC_WEB = import.meta.env.VITE_PUBLIC_WEB === "true";
const learnerId = "public-learner";
const classId = "public-web-v1";

/** A separate local learning space; it grants no school-server identity or permissions. */
export function publicLearningSession(language: "en" | "ur" = "en"): AccessSession {
  return { role: "student", id: learnerId, name: language === "ur" ? "سیکھنے والے" : "Learner", classId, guest: true };
}
export function isPublicLearner(session: AccessSession | null): boolean {
  return Boolean(session?.guest === true && session.role === "student" && session.id === learnerId && session.classId === classId && !session.remote);
}
