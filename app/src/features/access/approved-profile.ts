import { passwordHash, newSalt, type AccessSession } from "./preview-access";

type Profile = {
  id: string; classId: string; name: string; server: string;
  classCode: string; studentId: string; salt: string; hash: string;
  failures: number; until: number;
};
// Bind the verifier to the class and endpoint used for subsequent sign-in.
const scope = (p: Omit<Profile, "hash" | "failures" | "until">) =>
  JSON.stringify([p.salt, p.server, p.classId, p.id, p.classCode, p.studentId, p.name]);
const key = "learnai.approved-profiles.v1";
const normalize = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
function profiles(): Profile[] {
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}
export const hasProfiles = () => profiles().length > 0;
export async function rememberApproved(session: AccessSession, classCode: string, studentId: string, password: string) {
  if (!session.remote || session.role !== "student" || !classCode || !studentId) return;
  const { id, classId, name, remote: { server } } = session;
  const salt = newSalt();
  const identity = { id, classId, name, server, classCode, studentId, salt };
  const hash = await passwordHash(password, scope(identity), true);
  const list = profiles().filter(p => !(p.server === server && (p.id === id ||
    (p.classCode === classCode && normalize(p.studentId) === normalize(studentId)))));
  list.push({ ...identity, hash, failures: 0, until: 0 });
  localStorage.setItem(key, JSON.stringify(list));
}

// Keep the password only in the live sign-in session, never in browser storage.
const pending = new WeakMap<AccessSession, { profile: Profile; password: string }>();
export const pendingLogin = (session: AccessSession) => pending.get(session);
export function forgetLogin(session: AccessSession, revoked = false) {
  const saved = pending.get(session);
  pending.delete(session);
  if (revoked && saved) localStorage.setItem(key, JSON.stringify(profiles().filter(p => p.salt !== saved.profile.salt)));
}
export async function unlockApproved(name: string, password: string, server = "") {
  const list = profiles();
  const candidates = list.filter(p => !server || p.server === server);
  const ids = candidates.filter(p => normalize(p.studentId) === normalize(name));
  const matching = ids.length ? ids : candidates.filter(p => normalize(p.name) === normalize(name));
  if (matching.length > 1) return "ambiguous";
  const profile = matching[0];
  if (!profile || profile.until > Date.now()) return null;
  if (await passwordHash(password, scope(profile), true) !== profile.hash) {
    if (++profile.failures >= 5) {
      profile.failures = 0;
      profile.until = Date.now() + 30_000;
    }
    localStorage.setItem(key, JSON.stringify(list));
    return null;
  }
  profile.failures = profile.until = 0;
  localStorage.setItem(key, JSON.stringify(list));
  const { id, classId, name: savedName } = profile;
  const session: AccessSession = { role: "student", id, classId, name: savedName };
  pending.set(session, { profile, password });
  return session;
}
