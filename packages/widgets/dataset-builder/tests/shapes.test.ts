import { expect, test } from "vitest";
import { trainAndReport, type Sample } from "../src/ml";

// Pictures like the app's drawn "Shapes" set: dark shape on a light 24 x 24 background.
function shape(kind: number, seed: number): Float32Array {
  let s = seed;
  const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const out = new Float32Array(24 * 24 * 3).fill(0.95);
  const cx = 11 + r() * 2, cy = 12 + r() * 2, size = 13 + r() * 3;
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    const dx = x - cx, dy = y - cy;
    const inside = kind === 0 ? dx * dx + dy * dy < (size / 2) ** 2
      : kind === 1 ? Math.abs(dx) < size / 2 && Math.abs(dy) < size / 2
      : dy > -size / 2 && dy < size / 2 && Math.abs(dx) < (dy + size / 2) / 1.6;
    if (inside) for (let c = 0; c < 3; c++) out[(y * 24 + x) * 3 + c] = 0.15;
  }
  return out;
}
const make = (n: number, from: number): Sample[] => [0, 1, 2].flatMap((label) =>
  Array.from({ length: n }, (_, i) => ({ id: `${label}-${from + i}`, label, x: shape(label, from + i * 13 + label) })));

for (const model of ["logistic_regression", "knn", "neural_network"] as const) {
  test(`${model} tells drawn circles, squares and triangles apart`, async () => {
    const { report } = await trainAndReport({ train: make(21, 0), validation: make(4, 900), test: make(5, 1900) }, 3,
      { model, epochs: 30, hidden_units: 32, neighbours: 3, seed: 42 });
    expect(report.accuracy.test).toBeGreaterThanOrEqual(0.8);
  }, 60000);
}
