// Preview access implementation. Owner: Majid.
export type AccessRole = "student" | "teacher";
export interface LocalClass {
  id: string;
  name: string;
  code: string;
  teacher: string;
}
export interface AccessSession {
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
/** Read Access Session at this module boundary. */
export function readAccessSession(): AccessSession | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null");
    if (
      s &&
      (s.role === "teacher" || s.role === "student") &&
      typeof s.id === "string" &&
      typeof s.name === "string" &&
      (s.remote
        ? typeof s.classId === "string" &&
          typeof s.remote.token === "string" &&
          typeof s.remote.server === "string"
        : s.classId === readClass().id)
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
