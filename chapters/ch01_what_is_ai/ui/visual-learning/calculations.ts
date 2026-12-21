// Calculations implementation. Owner: Majid.
export interface ColumnStep {
  column: number;
  left: number;
  right: number;
  carryIn: number;
  digit: number;
  carryOut: number;
}
/** Add Columns at this module boundary. */
export function addColumns(a: number, b: number) {
  if (![a, b].every((n) => Number.isSafeInteger(n) && n >= 0))
    throw new Error("Expected nonnegative safe integers");
  const steps: ColumnStep[] = [];
  let left = a,
    right = b,
    carry = 0,
    place = 1,
    total = 0;
  do {
    const x = left % 10,
      y = right % 10,
      sum = x + y + carry;
    steps.push({
      column: steps.length,
      left: x,
      right: y,
      carryIn: carry,
      digit: sum % 10,
      carryOut: Math.floor(sum / 10),
    });
    total += (sum % 10) * place;
    carry = Math.floor(sum / 10);
    left = Math.floor(left / 10);
    right = Math.floor(right / 10);
    place *= 10;
  } while (left || right || carry);
  if (!Number.isSafeInteger(total)) throw new Error("Sum exceeds safe range");
  return { total, steps };
}
export const numberList = Array.from(
  { length: 100 },
  (_, i) => ((i * 37 + 13) % 89) + 11,
);
/** Sum Rows at this module boundary. */
export function sumRows(values: readonly number[], processed: number) {
  return values
    .slice(0, Math.max(0, Math.min(values.length, Math.floor(processed))))
    .reduce((sum, value) => sum + value, 0);
}
export const DEMO_PACING = {
  small: { child: 2400, robot: 1200 },
  columns: { child: 14000, robot: 1400 },
  list: { child: 16000, robot: 1800 },
} as const;
/** Processed Rows at this module boundary. */
export function processedRows(
  elapsed: number,
  duration: number,
  count: number,
) {
  return Math.min(count, Math.floor((Math.max(0, elapsed) / duration) * count));
}
