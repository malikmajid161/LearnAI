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
  return {
    id: "local-class-1",
    name: "Class 9",
    code: "LEARN01",
    teacher: "Teacher",
  };
}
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
/** Join Class at this module boundary. */
export function joinClass(
  id: string,
  name: string,
  code: string,
): AccessSession {
  const group = readClass(),
    clean = id.trim();
  if (!/^[a-z0-9_-]{2,24}$/i.test(clean)) throw new Error("student-id");
  if (code.trim().toUpperCase() !== group.code.toUpperCase())
    throw new Error("class-code");
  const students = readStudents(),
    existing = students.find(
      (s) =>
        s.id.toLowerCase() === clean.toLowerCase() && s.classId === group.id,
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
        .toLowerCase()
        .slice(0, 14) || "student";
    let n = 1,
      id = "";
    do id = base + String(n++).padStart(2, "0");
    while (taken.has(id));
    taken.add(id);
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
