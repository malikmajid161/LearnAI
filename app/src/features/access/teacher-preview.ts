import { readAccessSession, type AccessSession } from "./preview-access";
export const isTeacherPreview = (session: AccessSession | null = readAccessSession()) => session?.role === "teacher";
