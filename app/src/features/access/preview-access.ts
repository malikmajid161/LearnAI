import { PUBLIC_WEB, isPublicLearner } from "./public-web";
// Preview access implementation. Owner: Majid.
export type AccessRole = "student" | "teacher";
export interface LocalClass {
  id: string;
  name: string;
  code: string;
  teacher: string;
  /** FR-ACC-004: false while the teacher has closed joining. Missing means open. */
  open?: boolean;
}
export interface AccessSession {
  guest?: true;
  role: AccessRole;
  id: string;
  name: string;
  classId: string;
  /** Present when signed in through a school server. */
  remote?: { token: string; server: string };
}
export interface LocalStudent {
  id: string;
  name: string;
  classId: string;
  joinedAt: string;
  /** Salted, slow hash of the password. Missing until the student chooses one. */
  salt?: string;
  hash?: string;
  fails?: number;
  lockedUntil?: number;
}
const classKey = "learnai.preview.class.v1",
  studentsKey = "learnai.preview.students.v1",
  sessionKey = "learnai.preview.access.v1";
/** Read Class at this module boundary. */
export function readClass(): LocalClass {
  try {
    const c = JSON.parse(localStorage.getItem(classKey) ?? "null");
    if (
      c &&
      typeof c.id === "string" &&
      typeof c.code === "string" &&
      typeof c.name === "string" &&
      typeof c.teacher === "string"
    )
      return c;
  } catch {
    /* Use the initial classroom. */
  }
  const first = {
    id: "local-class-1",
    name: "Class 9",
    code: randomClassCode(),
    teacher: "Teacher",
  };
  try {
    saveClass(first);
  } catch {
    /* The code stays random for this visit only. */
  }
  return first;
}
const codeAlphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** A class code like K7M2-Q9XB: random, no look-alike letters, never taken from a name. */
export function randomClassCode() {
  const bytes = new Uint32Array(8);
  crypto.getRandomValues(bytes);
  const chars = Array.from(bytes, (b) => codeAlphabet[b % codeAlphabet.length]);
  return chars.slice(0, 4).join("") + "-" + chars.slice(4).join("");
}
const plainCode = (value: string) => value.toUpperCase().replace(/[\s-]/g, "");
/** Save Class at this module boundary. */
export function saveClass(value: LocalClass) {
  localStorage.setItem(classKey, JSON.stringify(value));
}
/** Read Students at this module boundary. */
export function readStudents(): LocalStudent[] {
  try {
    const values: unknown = JSON.parse(
      localStorage.getItem(studentsKey) ?? "[]",
    );
    if (!Array.isArray(values)) return [];
    return values.filter(
      (v): v is LocalStudent =>
        !!v &&
        typeof v.id === "string" &&
        typeof v.name === "string" &&
        typeof v.classId === "string" &&
        typeof v.joinedAt === "string",
    );
  } catch {
    return [];
  }
}
const joinLockKey = "learnai.preview.join-lock.v1";
/** Seconds a student must wait after too many wrong class codes, or 0. */
export function joinLockedSeconds() {
  try {
    const v = JSON.parse(localStorage.getItem(joinLockKey) ?? "null");
    const left = v && typeof v.until === "number" ? v.until - Date.now() : 0;
    return left > 0 ? Math.ceil(left / 1000) : 0;
  } catch {
    return 0;
  }
}
/** Five wrong codes lock sign-in for a minute, then two, four, up to fifteen minutes. */
function noteJoinFailure() {
  try {
    const v = JSON.parse(localStorage.getItem(joinLockKey) ?? "null") ?? {};
    const fails = (typeof v.fails === "number" ? v.fails : 0) + 1;
    const rounds = Math.floor(fails / 5);
    const until =
      fails % 5 === 0
        ? Date.now() + Math.min(15, 2 ** (rounds - 1)) * 60_000
        : 0;
    localStorage.setItem(joinLockKey, JSON.stringify({ fails, until }));
  } catch {
    /* Without storage the check still fails closed on the code itself. */
  }
}
/** Join Class at this module boundary. */
export function joinClass(
  id: string,
  name: string,
  code: string,
): AccessSession {
  const group = readClass(),
    clean = id.trim();
  if (!/^[a-z0-9_ -]{2,24}$/i.test(clean)) throw new Error("student-id");
  const wait = joinLockedSeconds();
  if (wait) throw new Error("locked");
  if (plainCode(code) !== plainCode(group.code)) {
    noteJoinFailure();
    throw new Error("class-code");
  }
  localStorage.removeItem(joinLockKey);
  const students = readStudents(),
    existing = students.find(
      (s) =>
        s.id.toLowerCase().replace(/[\s-]/g, "") ===
          clean.toLowerCase().replace(/[\s-]/g, "") && s.classId === group.id,
    );
  const student = existing ?? {
    id: clean,
    name: name.trim().slice(0, 50) || clean,
    classId: group.id,
    joinedAt: new Date().toISOString(),
  };
  if (!existing)
    localStorage.setItem(studentsKey, JSON.stringify([...students, student]));
  return {
    role: "student",
    id: student.id,
    name: student.name,
    classId: group.id,
  };
}
const encode = (bytes: ArrayBuffer | Uint8Array) =>
  Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
/** NFR-SEC-002: salted PBKDF2. Only where the browser has no crypto does it fall back to a weaker hash. */
export async function passwordHash(password: string, salt: string, strict = false) {
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const bits = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        iterations: 150_000,
        salt: new TextEncoder().encode(salt),
      },
      key,
      256,
    );
    return encode(bits);
  } catch {
    if (strict) throw new Error("Secure device storage unavailable");
    let h = 2166136261;
    const text = salt + ":" + password;
    for (let i = 0; i < text.length; i++)
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return "f" + (h >>> 0).toString(16);
  }
}
export const newSalt = () => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return encode(bytes);
};
export const PASSWORD_MIN = 6;
const sameId = (a: string, b: string) =>
  a.toLowerCase().replace(/[\s-]/g, "") ===
  b.toLowerCase().replace(/[\s-]/g, "");
/** Why a sign-in or join was refused. `seconds` is set while an account is locked. */
export class LocalAuthError extends Error {
  constructor(
    public reason:
      | "student-id"
      | "class-code"
      | "locked"
      | "password"
      | "taken"
      | "closed"
      | "wrong"
      | "account-locked"
      | "no-password",
    public seconds = 0,
  ) {
    super(reason);
  }
}
function guardClassCode(code: string) {
  const group = readClass();
  if (joinLockedSeconds())
    throw new LocalAuthError("locked", joinLockedSeconds());
  if (plainCode(code) !== plainCode(group.code)) {
    noteJoinFailure();
    throw new LocalAuthError("class-code");
  }
  localStorage.removeItem(joinLockKey);
  return group;
}
const deviceClassId = (code: string) => "device-class:" + plainCode(code);
const sessionFor = (s: LocalStudent): AccessSession => ({
  role: "student",
  id: s.id,
  name: s.name,
  classId: s.classId,
});
const saveStudents = (list: LocalStudent[]) =>
  localStorage.setItem(studentsKey, JSON.stringify(list));
/** FR-ACC-002/004: join with the class code, a Student ID and a password of at least six characters. */
export async function registerLocalStudent(
  code: string,
  id: string,
  password: string,
  name = "",
  deviceOnly = false,
): Promise<AccessSession> {
  const clean = id.trim().replace(/\s+/g, " ");
  if (!/^[a-z0-9_. -]{2,30}$/i.test(clean))
    throw new LocalAuthError("student-id");
  const group = deviceOnly ? { id: deviceClassId(code), open: true } : guardClassCode(code);
  if (group.open === false) throw new LocalAuthError("closed");
  if (password.length < PASSWORD_MIN || password.length > 64)
    throw new LocalAuthError("password");
  const all = readStudents(),
    existing = all.find((s) => s.classId === group.id && sameId(s.id, clean));
  // An ID the teacher made, or one whose password was reset, has no password yet: this sets it.
  if (existing?.hash) throw new LocalAuthError("taken");
  const salt = newSalt(),
    hash = await passwordHash(password, salt);
  const student: LocalStudent = {
    ...(existing ?? {
      id: clean,
      name: name.trim().slice(0, 50) || clean,
      classId: group.id,
      joinedAt: new Date().toISOString(),
    }),
    salt,
    hash,
    fails: 0,
    lockedUntil: 0,
  };
  saveStudents(
    existing
      ? all.map((s) => (s === existing ? student : s))
      : [...all, student],
  );
  return sessionFor(student);
}
/** FR-ACC-003/009: five wrong passwords in a row lock that account for 30 seconds. */
export async function signInLocalStudent(
  code: string,
  id: string,
  password: string,
  deviceOnly = false,
): Promise<AccessSession> {
  const group = deviceOnly ? { id: deviceClassId(code) } : guardClassCode(code),
    all = readStudents(),
    student = all.find(
      (s) => s.classId === group.id && sameId(s.id, id.trim()),
    );
  if (!student) throw new LocalAuthError("wrong");
  if (!student.hash || !student.salt) throw new LocalAuthError("no-password");
  const left = (student.lockedUntil ?? 0) - Date.now();
  if (left > 0)
    throw new LocalAuthError("account-locked", Math.ceil(left / 1000));
  if ((await passwordHash(password, student.salt)) === student.hash) {
    saveStudents(
      all.map((s) => (s === student ? { ...s, fails: 0, lockedUntil: 0 } : s)),
    );
    return sessionFor(student);
  }
  const fails = (student.fails ?? 0) + 1,
    locked = fails >= 5;
  saveStudents(
    all.map((s) =>
      s === student
        ? {
            ...s,
            fails: locked ? 0 : fails,
            lockedUntil: locked ? Date.now() + 30_000 : 0,
          }
        : s,
    ),
  );
  if (locked) throw new LocalAuthError("account-locked", 30);
  throw new LocalAuthError("wrong");
}
/** FR-ACC-007: after a reset the student chooses a new password through "Join your class". */
export function resetLocalPassword(classId: string, id: string) {
  saveStudents(
    readStudents().map((s) =>
      s.classId === classId && s.id === id
        ? { ...s, salt: undefined, hash: undefined, fails: 0, lockedUntil: 0 }
        : s,
    ),
  );
}
/** Read Access Session at this module boundary. */
export function readAccessSession(): AccessSession | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null");
    if (
      s &&
      (s.role === "teacher" || s.role === "student") &&
      typeof s.id === "string" &&
      typeof s.name === "string" &&
      (s.guest
        ? PUBLIC_WEB && isPublicLearner(s)
        : s.remote
        ? typeof s.classId === "string" &&
          typeof s.remote.token === "string" &&
          typeof s.remote.server === "string"
        : s.classId === readClass().id || (s.role === "student" && readStudents().some(student => student.id === s.id && student.classId === s.classId && student.classId.startsWith("device-class:") && student.hash)))
    )
      return s;
  } catch {
    /* Show the entry screen. */
  }
  return null;
}
/** Save Access Session at this module boundary. */
export function saveAccessSession(session: AccessSession) {
  sessionStorage.setItem(sessionKey, JSON.stringify(session));
}
/** Clear Access Session at this module boundary. */
export function clearAccessSession() {
  try {
    sessionStorage.removeItem(sessionKey);
  } catch {
    /* The active in-memory session can still end. */
  }
}
/** Four random digits that never start with zero, so an ID is easy to read out and type. */
function randomDigits(n: number) {
  const bytes = new Uint32Array(n);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b, i) =>
    String((b % (i ? 10 : 9)) + (i ? 0 : 1)),
  ).join("");
}
/** Add students to the local class. Each one gets a unique ID to sign in with the class code. */
export function addLocalStudents(names: string[]): LocalStudent[] {
  const group = readClass(),
    all = readStudents(),
    taken = new Set(
      all.filter((s) => s.classId === group.id).map((s) => s.id.toLowerCase()),
    ),
    made: LocalStudent[] = [];
  for (const raw of names) {
    const name = raw.trim().replace(/\s+/g, " ").slice(0, 50);
    const base =
      name
        .normalize("NFKD")
        .replace(/[^a-zA-Z]/g, "")
        .toUpperCase()
        .slice(0, 5) || "STD";
    let id = "";
    do id = base + "-" + randomDigits(4);
    while (taken.has(id.toLowerCase()));
    taken.add(id.toLowerCase());
    made.push({
      id,
      name,
      classId: group.id,
      joinedAt: new Date().toISOString(),
    });
  }
  localStorage.setItem(studentsKey, JSON.stringify([...all, ...made]));
  return made;
}

/** Remove one student from the local class list. Their saved results are cleared by the caller. */
export function removeLocalStudent(classId: string, id: string) {
  localStorage.setItem(
    studentsKey,
    JSON.stringify(
      readStudents().filter((s) => !(s.classId === classId && s.id === id)),
    ),
  );
}
