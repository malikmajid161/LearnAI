// Pure image maths for Chapter 6. Every number the narration quotes comes from here. Owner: Majid.
export type Grid = number[][];
export type Pixel = [number, number, number];

export const BADGE_SIZE = 8;
/** An 8x8 grayscale school badge: a bright square on a dark background. */
export function badge(): Grid {
  return Array.from({ length: BADGE_SIZE }, (_, r) =>
    Array.from({ length: BADGE_SIZE }, (_, c) => (r >= 2 && r <= 5 && c >= 2 && c <= 5 ? 220 : 40)),
  );
}
export const clamp = (value: number) => Math.max(0, Math.min(255, Math.round(value)));
export const gridSize = (grid: Grid) => grid.length * (grid[0]?.length ?? 0);
/** Adds a constant to every pixel and clamps to the 0..255 range. */
export function brighten(grid: Grid, delta: number): Grid {
  return grid.map((row) => row.map((v) => clamp(v + delta)));
}
/** Values stored for a width x height image with the given number of channels. */
export function valueCount(width: number, height: number, channels: number) {
  if (![width, height, channels].every((n) => Number.isInteger(n) && n > 0)) throw new Error("bad_size");
  return width * height * channels;
}
/** A colour pixel as three channel numbers; used to show how red, green and blue mix. */
export function mix(r: number, g: number, b: number): Pixel {
  return [clamp(r), clamp(g), clamp(b)];
}
export const toGray = ([r, g, b]: Pixel) => clamp(0.299 * r + 0.587 * g + 0.114 * b);

export type Kernel = number[][];
export const verticalEdge: Kernel = [
  [-1, 0, 1],
  [-2, 0, 2],
  [-1, 0, 1],
];
/** One filter result for the 3x3 patch whose top-left cell is (row, col). */
export function patchSum(grid: Grid, kernel: Kernel, row: number, col: number): number {
  let total = 0;
  for (let i = 0; i < kernel.length; i++)
    for (let j = 0; j < kernel[i].length; j++) {
      const cell = grid[row + i]?.[col + j];
      if (cell === undefined) throw new Error("patch_outside_image");
      total += kernel[i][j] * cell;
    }
  return total;
}
/** Slides the kernel over every full patch. */
export function convolve(grid: Grid, kernel: Kernel): Grid {
  const rows = grid.length - kernel.length + 1,
    cols = grid[0].length - kernel[0].length + 1;
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => patchSum(grid, kernel, r, c)),
  );
}
