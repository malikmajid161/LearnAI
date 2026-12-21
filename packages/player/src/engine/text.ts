// Text implementation. Owner: Majid.
import type { Data, WidgetResult } from "./types";

export const captionDuration = (text: string) =>
  Math.max(2000, 55 * text.length);
export const copy = <T>(value: T): T =>
  value === undefined ? value : (JSON.parse(JSON.stringify(value)) as T);
/** Plain Object at this module boundary. */
export function plainObject(value: unknown): value is Data {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
/** Valid Result at this module boundary. */
export function validResult(value: unknown): value is WidgetResult {
  return (
    plainObject(value) &&
    typeof value.score === "number" &&
    Number.isFinite(value.score) &&
    value.score >= 0 &&
    value.score <= 1 &&
    Number.isInteger(value.attempts) &&
    typeof value.attempts === "number" &&
    value.attempts >= 1 &&
    plainObject(value.details) &&
    (value.outcomeId === undefined ||
      (typeof value.outcomeId === "string" &&
        /^[a-z][a-z0-9_]*$/.test(value.outcomeId)))
  );
}
/** Interpolate at this module boundary. */
export function interpolate(
  text: string,
  values: Data,
  missing: (key: string) => void,
): string {
  return text.replace(
    /\{\{([a-z][a-z0-9_]*)(?::(percent|int|fixed1|fixed2))?\}\}/g,
    (_match, key: string, format?: string) => {
      const value = values[key];
      if (format && typeof value === "number" && Number.isFinite(value)) {
        if (format === "percent") return `${Math.round(value * 100)}%`;
        if (format === "int") return String(Math.round(value));
        return value.toFixed(format === "fixed1" ? 1 : 2);
      }
      if (
        !format &&
        (typeof value === "string" ||
          typeof value === "boolean" ||
          (typeof value === "number" && Number.isFinite(value)))
      )
        return String(value);
      missing(key);
      return "?";
    },
  );
}
