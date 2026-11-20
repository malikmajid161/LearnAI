import type { Weights } from "./types";
/** Clip the real implicit line to the unit square, including vertical boundaries. */
export function clipBoundary({ w1, w2, b }: Weights): [number, number][] {
  const points: [number, number][] = [];
  if (Math.abs(w2) > 1e-10)
    for (const x of [0, 1]) {
      const y = -(w1 * x + b) / w2;
      if (y >= 0 && y <= 1) points.push([x, y === 0 ? 0 : y]);
    }
  if (Math.abs(w1) > 1e-10)
    for (const y of [0, 1]) {
      const x = -(w2 * y + b) / w1;
      if (x >= 0 && x <= 1) points.push([x === 0 ? 0 : x, y]);
    }
  return points
    .filter(
      (p, i, all) =>
        all.findIndex(
          (q) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 1e-8,
        ) === i,
    )
    .slice(0, 2);
}
