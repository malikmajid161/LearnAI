// Input checks for sign-in and classroom forms, written for first-time computer users. Owner: Majid.

/** Urdu (۰-۹) and Arabic (٠-٩) keyboard digits become 0-9. */
export function latinDigits(value: string) {
  return value.replace(/[\u06f0-\u06f9\u0660-\u0669]/g, (d) =>
    String(d.charCodeAt(0) & 0xf),
  );
}

export type Checked<E extends string> = { ok: true; value: string } | { ok: false; error: E };

export function checkLoginCode(input: string): Checked<"empty" | "short" | "long" | "format"> {
  const value = latinDigits(input).toUpperCase().replace(/[\s\-_–—.]/g, "");
  if (!value) return { ok: false, error: "empty" };
  if (!/^[A-Z0-9]+$/.test(value) || !/^[ST]/.test(value)) return { ok: false, error: "format" };
  if (value.length < 9) return { ok: false, error: "short" };
  if (value.length > 9) return { ok: false, error: "long" };
  return { ok: true, value };
}

export function checkPin(input: string): Checked<"empty" | "digits" | "length"> {
  const value = latinDigits(input).replace(/\s/g, "");
  if (!value) return { ok: false, error: "empty" };
  if (!/^\d+$/.test(value)) return { ok: false, error: "digits" };
  if (value.length !== 6) return { ok: false, error: "length" };
  return { ok: true, value };
}

/** FR-ACC-009: at least six characters of any kind. */
export function checkPassword(input: string): Checked<"empty" | "short" | "long"> {
  const value = latinDigits(input);
  if (!value) return { ok: false, error: "empty" };
  if (value.length < 6) return { ok: false, error: "short" };
  if (value.length > 64) return { ok: false, error: "long" };
  return { ok: true, value };
}

/** A Student ID is typed by the student: letters, numbers, dash, dot, underscore, 2-30 long. */
export function checkStudentId(input: string): Checked<"empty" | "format"> {
  const value = latinDigits(input).trim().replace(/\s+/g, " ");
  if (!value) return { ok: false, error: "empty" };
  if (!/^[A-Za-z0-9_. -]{2,30}$/.test(value)) return { ok: false, error: "format" };
  return { ok: true, value };
}

/** Format partial input too, so students only type the letters and digits. */
export function formatClassCode(input: string): string {
  const plain = latinDigits(input).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  return plain.length > 4 ? plain.slice(0, 4) + "-" + plain.slice(4) : plain;
}

/** A class code looks like K7M2-Q9XB: eight letters and numbers. */
export function checkClassCode(input: string): Checked<"empty" | "format"> {
  const plain = latinDigits(input).toUpperCase().replace(/[\s\-_–—.]/g, "");
  if (!plain) return { ok: false, error: "empty" };
  if (!/^[A-Z0-9]{8}$/.test(plain)) return { ok: false, error: "format" };
  return { ok: true, value: plain.slice(0, 4) + "-" + plain.slice(4) };
}

export function checkServerAddress(input: string): Checked<"empty" | "format"> {
  let value = latinDigits(input).replace(/\s/g, "").replace(/\/+$/, "");
  if (!value) return { ok: false, error: "empty" };
  if (/^[a-z]+:$/i.test(value)) return { ok: false, error: "format" };
  if (!/^[a-z]+:\/\//i.test(value)) value = "http://" + value;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password)
      return { ok: false, error: "format" };
    return { ok: true, value: url.origin + url.pathname.replace(/\/+$/, "") };
  } catch {
    return { ok: false, error: "format" };
  }
}

const tidy = (name: string) => name.trim().replace(/\s+/g, " ");
const same = (a: string, b: string) => tidy(a).toLocaleLowerCase() === tidy(b).toLocaleLowerCase();

export function checkClassName(
  input: string,
  existing: readonly string[],
): Checked<"empty" | "long" | "duplicate"> {
  const value = tidy(input);
  if (!value) return { ok: false, error: "empty" };
  if (value.length > 80) return { ok: false, error: "long" };
  if (existing.some((name) => same(name, value))) return { ok: false, error: "duplicate" };
  return { ok: true, value };
}

export type StudentNames =
  | { ok: true; names: string[]; duplicates: string[] }
  | { ok: false; error: "empty" | "too-many" }
  | { ok: false; error: "invalid"; name: string };

export function checkStudentNames(input: string, existing: readonly string[]): StudentNames {
  const names = input.split("\n").map(tidy).filter(Boolean);
  if (!names.length) return { ok: false, error: "empty" };
  if (names.length > 200) return { ok: false, error: "too-many" };
  const bad = names.find((name) => name.length > 80 || !/\p{L}/u.test(name));
  if (bad) return { ok: false, error: "invalid", name: bad.slice(0, 40) };
  const duplicates = names.filter(
    (name, i) =>
      existing.some((other) => same(other, name)) || names.slice(0, i).some((other) => same(other, name)),
  );
  return { ok: true, names, duplicates };
}
