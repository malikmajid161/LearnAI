// Teacher PIN for the offline classroom. Only a salted hash is stored on the device. Owner: Majid.
const pinKey = "learnai.preview.teacher-pin.v1",
  lockKey = "learnai.preview.teacher-lock.v1";
const maxTries = 5,
  lockMs = 60_000;

async function digest(salt: string, pin: string) {
  const text = `${salt}:${pin}`;
  try {
    const bytes = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(text),
    );
    return Array.from(new Uint8Array(bytes), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
  } catch {
    // Insecure context fallback: still not the plain PIN.
    let h = 2166136261;
    for (let i = 0; i < text.length; i++)
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return "f" + (h >>> 0).toString(16);
  }
}
const readPin = (): { salt: string; hash: string } | null => {
  try {
    const v = JSON.parse(localStorage.getItem(pinKey) ?? "null");
    return v && typeof v.salt === "string" && typeof v.hash === "string"
      ? v
      : null;
  } catch {
    return null;
  }
};
export const hasTeacherPin = () => readPin() !== null;
export async function setTeacherPin(
  pin: string,
  { onlyIfUnset = false }: { onlyIfUnset?: boolean } = {},
) {
  const salt = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const hash = await digest(salt, pin);
  if (onlyIfUnset && hasTeacherPin()) return false;
  localStorage.setItem(pinKey, JSON.stringify({ salt, hash }));
  localStorage.removeItem(lockKey);
  return true;
}
/** Seconds the teacher must wait after too many wrong PINs, or 0. */
export function lockedSeconds() {
  try {
    const v = JSON.parse(localStorage.getItem(lockKey) ?? "null");
    const left = v && typeof v.until === "number" ? v.until - Date.now() : 0;
    return left > 0 ? Math.ceil(left / 1000) : 0;
  } catch {
    return 0;
  }
}
export type PinResult = "ok" | "wrong" | "locked" | "unset";
export async function verifyTeacherPin(pin: string): Promise<PinResult> {
  const saved = readPin();
  if (!saved) return "unset";
  if (lockedSeconds()) return "locked";
  if ((await digest(saved.salt, pin)) === saved.hash) {
    localStorage.removeItem(lockKey);
    return "ok";
  }
  let tries = 1;
  try {
    const v = JSON.parse(localStorage.getItem(lockKey) ?? "null");
    if (v && typeof v.tries === "number") tries = v.tries + 1;
  } catch {
    /* start counting again */
  }
  const locked = tries >= maxTries;
  localStorage.setItem(
    lockKey,
    JSON.stringify({
      tries: locked ? 0 : tries,
      until: locked ? Date.now() + lockMs : 0,
    }),
  );
  return locked ? "locked" : "wrong";
}
