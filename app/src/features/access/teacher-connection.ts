import type { PublicTeacher } from "./school-server";
const key = "learnai.remembered-teacher.v1";
const sessionKey = "learnai.selected-teacher";

export function rememberedTeacher(): PublicTeacher | null {
  try {
    const teacher = JSON.parse(localStorage.getItem(key) || "null");
    if (!teacher || !["id", "name", "school", "server"].every(field => typeof teacher[field] === "string") || !teacher.id) return null;
    const address = new URL(teacher.server);
    return ["http:", "https:"].includes(address.protocol) ? teacher : null;
  } catch { return null; }
}

export function rememberTeacher(teacher: PublicTeacher) {
  const value = JSON.stringify({ id: teacher.id, name: teacher.name, school: teacher.school, server: teacher.server });
  try { localStorage.setItem(key, value); } catch { /* Still allow this session to connect. */ }
  try { sessionStorage.setItem(sessionKey, value); } catch { /* The server remains authoritative. */ }
}

export function forgetTeacher() {
  try { localStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
  try { sessionStorage.removeItem(sessionKey); } catch { /* Storage may be unavailable. */ }
}
