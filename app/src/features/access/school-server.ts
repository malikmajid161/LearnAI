import { forgetLogin, pendingLogin, rememberApproved } from "./approved-profile";
import { rememberedTeacher } from "./teacher-connection";
import { chaptersNeedingHelp } from "../assessment/retake";
// Talks to the LearnAI school server and keeps a student's progress in sync. Owner: Majid.
import { timeSummary } from "./learning-time";
import { mergeProgress, type ProgressData } from "@learnai/progress/merge";
import { chapterOneQuizKey } from "../../../../chapters/ch01_what_is_ai/ui/quiz/preview-results";
import { progressKey } from "../../../../chapters/ch02_data_the_fuel_of_ai/ui/progress/store";
import {
  courseProgress,
  lessonCount,
  resetCourseProgress,
} from "./course-progress";
import { saveGrants } from "@learnai/progress/grants";
import { signInLocalStudent, type AccessSession } from "./preview-access";

const serverKey = "learnai.school-server.v1";
const fixedServer: string = import.meta.env?.VITE_LEARNAI_SERVER ?? "";

export function serverIsFixed() {
  return Boolean(fixedServer);
}
export function readServer(): string {
  if (fixedServer) return fixedServer.replace(/\/+$/, "");
  try {
    return localStorage.getItem(serverKey) ?? "";
  } catch {
    return "";
  }
}
export function saveServer(url: string) {
  if (url) localStorage.setItem(serverKey, url);
  else localStorage.removeItem(serverKey);
}

export class ServerError extends Error {
  constructor(
    public status: number,
    /** The server's reason, such as "password-too-short". */
    public reason = "",
    /** Seconds until sign-in is allowed again, when the account is locked. */
    public retryAfter = 0,
  ) {
    super("server-" + status);
  }
}

async function request<T>(
  path: string,
  token?: string,
  method = "GET",
  body?: unknown,
  server = readServer(),
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(server + path, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ServerError(0);
  }
  if (!response.ok) {
    const reason = await response
      .json()
      .then((v: { detail?: unknown }) =>
        typeof v.detail === "string" ? v.detail : "",
      )
      .catch(() => "");
    throw new ServerError(
      response.status,
      reason,
      Number(response.headers.get("Retry-After")) || 0,
    );
  }
  return response.json() as Promise<T>;
}

export async function connectServer(input: string, isCurrent = () => true) {
  const url = input.trim().replace(/\/+$/, "");
  if (!/^https?:\/\/[^\s/]+/i.test(url)) throw new ServerError(0);
  const health = await request<{ service?: string }>(
    "/health",
    undefined,
    "GET",
    undefined,
    url,
  );
  if (health.service !== "learnai-access") throw new ServerError(0);
  if (!isCurrent()) throw new ServerError(0);
  saveServer(url);
}

type LoginAnswer = {
  classCode?: string;
  token: string;
  role: "teacher" | "student";
  id: string;
  name: string;
  classId: string;
  mustChange?: boolean;
};

async function signIn(
  body: Record<string, string>,
): Promise<{ session: AccessSession; mustChange: boolean; classCode?: string }> {
  const server = readServer();
  const user = await request<LoginAnswer>("/login", undefined, "POST", body);
  if (body.studentId && user.classCode) body.classCode = user.classCode;
  const session: AccessSession = {
    role: user.role,
    id: user.id,
    name: user.name,
    classId: user.classId,
    remote: { token: user.token, server },
  };
  const mustChange = Boolean(user.mustChange);
  // A new password is chosen first; progress syncs after that.
  if (session.role === "student" && !mustChange) {
    // Bring forward a pre-0.3.6 device account only after both sign-ins match.
    if (body.classCode && body.studentId) {
      const previous = await signInLocalStudent(body.classCode, body.studentId, body.pin, true).catch(() => null);
      if (previous) {
        const linked = "learnai.linked-account.v1." + JSON.stringify([previous.classId, previous.id]);
        if (!localStorage.getItem(linked)) {
          apply(session, mergeProgress(collect(session), collect(previous)));
          localStorage.setItem(linked, JSON.stringify([session.classId, session.id]));
        }
      }
    }
    await syncProgress(session);
    await rememberApproved(session, body.classCode, body.studentId, body.pin).catch(() => {});
  }
  return { session, mustChange, classCode: user.classCode };
}

/** Teacher login ID (or a printed slip code) with a password. */
export const staffSignIn = (code: string, pin: string) => signIn({ code, pin });
export const schoolLogin = (code: string, pin: string) =>
  signIn({ code, pin }).then((r) => r.session);
/** Class codes only disambiguate legacy accounts. Printed student slips remain valid. */
export const studentSignIn = (
  classCode: string,
  studentId: string,
  password: string,
) => signIn({ classCode, studentId, pin: password }).catch(error => {
  if (!classCode && error instanceof ServerError && error.reason === "unknown-student-id"
      && /^S-[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(studentId))
    return signIn({ code: studentId, pin: password });
  throw error;
});
export const studentApproval = (
  classCode: string,
  studentId: string,
  password: string,
) =>
  request<{ approvalState: "pending" | "approved" | "rejected" }>(
    "/login",
    undefined,
    "POST",
    { classCode, studentId, pin: password, awaitApproval: true },
  );
/** FR-ACC-002: a student joins a class. The student signs in afterwards. */
export const registerStudent = (
  classCode: string,
  studentId: string,
  password: string,
  teacherId = "",
  name = "",
) =>
  request<{ ok: true; approvalPending?: boolean; teacherName?: string }>(
    "/register",
    undefined,
    "POST",
    { classCode, studentId, password, teacherId, name, schoolLogin: true },
  );

export type ClassPreview = { name: string; teacher: string; grade: string; teacherId: string };
export const previewClass = (classCode: string, server = readServer()) =>
  request<ClassPreview>("/classes/preview", undefined, "POST", { classCode }, server);
export type Membership = { name: string; teacher: string; state: "pending" | "approved" | "rejected" };
export const myClasses = (s: AccessSession) =>
  request<Membership[]>("/me/classes", s.remote!.token, "GET", undefined, s.remote!.server);
export const joinAnother = (s: AccessSession, classCode: string) =>
  request("/me/classes", s.remote!.token, "POST", { classCode }, s.remote!.server);

export type PublicTeacher = {
  id: string;
  name: string;
  school: string;
  server: string;
};
export const listPublicTeachers = (server: string) =>
  request<Omit<PublicTeacher, "server">[]>(
    "/public/teachers",
    undefined,
    "GET",
    undefined,
    server,
  );
export function selectedTeacher(): PublicTeacher | null {
  try {
    const teacher = JSON.parse(
      sessionStorage.getItem("learnai.selected-teacher") || JSON.stringify(rememberedTeacher()),
    );
    return teacher?.server === readServer() ? teacher : null;
  } catch {
    return null;
  }
}
/** Choose a new password for the signed-in account (needed after a teacher reset). */
export const changePassword = (session: AccessSession, password: string) =>
  request<{ ok: true }>(
    "/me/password",
    session.remote!.token,
    "POST",
    { password },
    session.remote!.server,
  ).then(() =>
    session.role === "student" ? syncProgress(session) : undefined,
  );

/** Revoke the session on the server. Offline, the token simply expires. */
export async function schoolLogout(session: AccessSession) {
  const remote = session.remote;
  if (!remote) return;
  await syncProgress(session).catch(() => undefined);
  await request(
    "/logout",
    remote.token,
    "POST",
    undefined,
    remote.server,
  ).catch(() => undefined);
}

function storageKeys(session: AccessSession) {
  const owner = [session.classId, session.role, session.id];
  return {
    dashboard: "learnai.dashboard.v1." + JSON.stringify(owner) + ".",
    fixed: {
      "ch1.quiz": chapterOneQuizKey(session),
      ch2: progressKey(session),
      ...Object.fromEntries(
        ["1.1", "1.2", "1.3"].map((lesson) => [
          "ch1.lesson." + lesson,
          "learnai.chapter-one.learning.v1." +
            JSON.stringify([...owner, lesson]),
        ]),
      ),
    } as Record<string, string>,
  };
}

function collect(session: AccessSession): ProgressData {
  const { dashboard, fixed } = storageKeys(session);
  const data: ProgressData = {};
  for (const [name, key] of Object.entries(fixed)) {
    const value = localStorage.getItem(key);
    if (value !== null) data[name] = value;
  }
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(dashboard))
      data["dash." + key.slice(dashboard.length)] = localStorage.getItem(key)!;
  }
  return data;
}

function apply(session: AccessSession, data: ProgressData) {
  const { dashboard, fixed } = storageKeys(session);
  for (const [name, value] of Object.entries(data)) {
    const key = name.startsWith("dash.")
      ? dashboard + name.slice(5)
      : fixed[name];
    if (key) localStorage.setItem(key, value);
  }
}

/** Sent only when there is something to flag. */
function helpField(session: AccessSession) {
  const help = chaptersNeedingHelp(session);
  return help.length ? { help } : {};
}

const lastSent = new WeakMap<AccessSession, string>();
let queue: Promise<void> = Promise.resolve();

/** Pull, merge and push this student's progress. Calls run one at a time. */
export function syncProgress(session: AccessSession): Promise<void> {
  const run = async () => {
    const remote = session.remote;
    if (!remote || session.role !== "student") return;
    // Teacher grants ride along with each sync; a failure here must never stop progress from syncing.
    try {
      saveGrants(localStorage, session, await request("/me/grants", remote.token, "GET", undefined, remote.server));
    } catch { /* keep the last copy */ }
    for (let attempt = 0; ; attempt++) {
      const saved = await request<{ version: number; data: ProgressData }>(
        "/me/progress",
        remote.token,
        "GET",
        undefined,
        remote.server,
      );
      // A teacher cleared this student's results: every device drops its own copy once.
      const { __cleared: clearedAt, ...savedData } = saved.data;
      const clearKey =
        "learnai.cleared." + JSON.stringify([session.classId, session.id]);
      if (
        clearedAt &&
        Number(clearedAt) > Number(localStorage.getItem(clearKey) ?? 0)
      ) {
        resetCourseProgress(session);
        localStorage.setItem(clearKey, clearedAt);
      }
      const merged: ProgressData = mergeProgress(collect(session), savedData);
      if (clearedAt) merged.__cleared = clearedAt;
      apply(session, merged);
      const snapshotForDevice = JSON.stringify(collect(session));
      const snapshot = JSON.stringify(merged);
      if (
        snapshot === JSON.stringify(saved.data) ||
        (saved.version === 0 && snapshot === "{}")
      ) {
        // Already up to date: remember that, so an idle student stops polling the server.
        lastSent.set(session, snapshotForDevice);
        return;
      }
      const progress = courseProgress(session);
      try {
        await request(
          "/me/progress",
          remote.token,
          "PUT",
          {
            version: saved.version,
            data: merged,
            summary: {
              lessons: progress.completed.size,
              lessonCount,
              activities: progress.activities,
              quiz: progress.latestQuiz?.score ?? null,
              ...helpField(session),
              ...timeSummary(session),
            },
          },
          remote.server,
        );
        lastSent.set(session, snapshotForDevice);
        return;
      } catch (error) {
        if (
          !(error instanceof ServerError && error.status === 409 && attempt < 3)
        )
          throw error;
      }
    }
  };
  const result = queue.then(run);
  queue = result.catch(() => undefined);
  return result;
}

/** Reconnect only to the original school and verify both IDs before any progress exchange. */
export function reconnectStudent(session: AccessSession, connected: (next: AccessSession) => void, denied: () => void) {
  const saved = pendingLogin(session);
  if (!saved) return;
  let stopped = false, busy = false;
  const { profile: p, password } = saved;
  const tick = async () => {
    if (busy || stopped || !pendingLogin(session)) return;
    busy = true;
    try {
      const login = (classCode: string) => request<LoginAnswer>("/login", undefined, "POST",
        { classCode, studentId: p.studentId, pin: password }, p.server);
      const user = await login(p.classCode).catch(error => {
        if (error instanceof ServerError && error.reason === "invalid-class-code") return login("");
        throw error;
      });
      if (stopped || !pendingLogin(session)) return;
      if (user.role !== "student" || user.id !== p.id || user.classId !== p.classId || user.mustChange) {
        forgetLogin(session, true);
        stopped = true;
        denied();
        return;
      }
      const next = { ...session, remote: { server: p.server, token: user.token } };
      stopped = true;
      forgetLogin(session);
      connected(next);
    } catch (e) {
      if (!stopped && e instanceof ServerError && [401, 403].includes(e.status)) {
        stopped = true;
        forgetLogin(session, true);
        denied();
      }
    } finally { busy = false; }
  };
  void tick();
  const timer = window.setInterval(tick, 15000);
  window.addEventListener("online", tick);
  return () => {
    stopped = true;
    window.clearInterval(timer);
    window.removeEventListener("online", tick);
  };
}

/** Sync when something changed locally. Returns a stop function. */
export function watchProgress(session: AccessSession, onSignedOut: () => void) {
  let syncing = false, stopped = false;
  const tick = () => {
    if (syncing || stopped) return;
    if (lastSent.get(session) === JSON.stringify(collect(session))) return;
    syncing = true;
    syncProgress(session).catch((error) => {
      if (!stopped && error instanceof ServerError && error.status === 401) onSignedOut();
      // Any other failure means offline: progress stays on this device and is retried.
    }).finally(() => { syncing = false; });
  };
  tick();
  const timer = window.setInterval(tick, 5_000);
  window.addEventListener("online", tick);
  return () => {
    stopped = true;
    window.clearInterval(timer);
    window.removeEventListener("online", tick);
  };
}

export type Credentials = {
  id: string;
  name: string;
  code: string;
  pin: string;
};
export type ServerClass = {
  grade?: string;
  id: string;
  name: string;
  registrationCode: string;
  registrationOpen: boolean;
  students: {
    id: string;
    name: string;
    linked?: boolean;
    studentId?: string;
    approvalState?: "pending" | "approved" | "rejected";
    summary: null | {
      lessons: number;
      lessonCount: number;
      activities: number;
      quiz: number | null;
      help?: number[];
      time?: Record<string, number[]>;
      lastActive?: number;
    };
  }[];
};
export type ClassGrant = { id: number; at: number; studentId: string | null; scope: "chapter" | "lesson"; target: string };
const token = (session: AccessSession) => session.remote!.token;
export const teacherApi = {
  account: (s: AccessSession) => request<{ name: string; teacherId: string; school: string }>("/teacher/account", token(s), "GET", undefined, s.remote!.server),
  updateAccount: (s: AccessSession, body: { name: string; teacherId: string; currentPassword: string; newPassword: string }) => request<{ name: string; teacherId: string; token: string }>("/teacher/account", token(s), "PATCH", body, s.remote!.server),
  approve: (s: AccessSession, studentId: string, accept: boolean) =>
    request<{ approvalState: string }>(
      `/teacher/students/${studentId}/approval`,
      token(s),
      "POST",
      { accept },
      s.remote!.server,
    ),
  registration: (
    s: AccessSession,
    classId: string,
    change: { open?: boolean; regenerate?: boolean },
  ) =>
    request<{ registrationCode: string; registrationOpen: boolean }>(
      `/teacher/classes/${classId}/registration`,
      token(s),
      "POST",
      change,
      s.remote!.server,
    ),
  audit: (s: AccessSession) =>
    request<{ at: number; action: string; target: string }[]>(
      "/teacher/audit",
      token(s),
      "GET",
      undefined,
      s.remote!.server,
    ),
  grants: (s: AccessSession, classId: string) =>
    request<ClassGrant[]>(`/teacher/classes/${classId}/grants`, token(s), "GET", undefined, s.remote!.server),
  grant: (s: AccessSession, classId: string, body: { scope: "chapter" | "lesson"; target: string; student_id?: string }) =>
    request(`/teacher/classes/${classId}/grants`, token(s), "POST", body, s.remote!.server),
  removeGrant: (s: AccessSession, classId: string, grantId: number) =>
    request(`/teacher/classes/${classId}/grants/${grantId}`, token(s), "DELETE", undefined, s.remote!.server),
  classes: (s: AccessSession) =>
    request<ServerClass[]>(
      "/teacher/classes",
      token(s),
      "GET",
      undefined,
      s.remote!.server,
    ),
  addClass: (s: AccessSession, name: string, grade = "") =>
    request<ServerClass>(
      "/teacher/classes",
      token(s),
      "POST",
      { name, grade },
      s.remote!.server,
    ),
  addStudents: (s: AccessSession, classId: string, names: string[]) =>
    request<Credentials[]>(
      `/teacher/classes/${classId}/students`,
      token(s),
      "POST",
      { names },
      s.remote!.server,
    ),
  clearProgress: (s: AccessSession, studentId: string) =>
    request<{ ok: true }>(
      `/teacher/students/${studentId}/clear-progress`,
      token(s),
      "POST",
      undefined,
      s.remote!.server,
    ),
  removeStudent: (s: AccessSession, studentId: string) =>
    request<{ ok: true }>(
      `/teacher/students/${studentId}`,
      token(s),
      "DELETE",
      undefined,
      s.remote!.server,
    ),
  resetStudent: (s: AccessSession, studentId: string) =>
    request<Credentials>(
      `/teacher/students/${studentId}/reset`,
      token(s),
      "POST",
      undefined,
      s.remote!.server,
    ),
};
