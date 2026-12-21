// Computes guided Chapter 3–4 scenes from editable inputs; no scripted results. Owner: Majid.
export type Sample = { id: string; x: number; y: number; label: number };
export type XY = { x: number; y: number };

/** Deterministic shuffle keeps partition membership reproducible and disjoint. */
export function seededSplit<T>(
  rows: readonly T[],
  fraction: number,
  seed = 73,
) {
  if (rows.length < 4 || fraction < 0.2 || fraction > 0.8)
    throw Error("invalid_split");
  const copy = [...rows];
  let state = seed >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 4294967296) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const count = Math.max(
    1,
    Math.min(copy.length - 1, Math.round(copy.length * fraction)),
  );
  return { train: copy.slice(0, count), test: copy.slice(count) };
}

/** Each perceptron update uses the known answer and current computed prediction. */
export function fitPerceptron(rows: readonly Sample[], steps: number) {
  const weights = [0, 0],
    trace: { weights: number[]; bias: number; mistake: boolean }[] = [];
  let bias = 0;
  for (let i = 0; i < Math.max(0, Math.min(500, steps)); i++) {
    const row = rows[i % rows.length];
    if (!row) break;
    const prediction =
      weights[0] * row.x + weights[1] * row.y + bias >= 0 ? 1 : 0;
    const error = row.label - prediction;
    weights[0] += 0.2 * error * row.x;
    weights[1] += 0.2 * error * row.y;
    bias += 0.2 * error;
    trace.push({ weights: [...weights], bias, mistake: error !== 0 });
  }
  const predict = (point: XY) =>
    weights[0] * point.x + weights[1] * point.y + bias >= 0 ? 1 : 0;
  return { weights, bias, trace, predict };
}

/** Compare only supplied training measurements, with stable ID tie-breaking. */
export function nearestClass(train: readonly Sample[], point: XY) {
  if (!train.length) throw Error("empty_training_data");
  return [...train].sort(
    (a, b) =>
      Math.hypot(a.x - point.x, a.y - point.y) -
        Math.hypot(b.x - point.x, b.y - point.y) || a.id.localeCompare(b.id),
  )[0].label;
}

/** Bounded Lloyd iterations expose actual assignments and centres to the animation. */
export function clusterPoints(
  points: readonly XY[],
  count: number,
  iterations: number,
) {
  if (
    !points.length ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > points.length
  )
    throw Error("invalid_clusters");
  let centres = Array.from({ length: count }, (_, i) => ({
    ...points[Math.floor((i * points.length) / count)],
  }));
  const nearest = (point: XY) =>
    centres.reduce(
      (best, centre, i) =>
        Math.hypot(point.x - centre.x, point.y - centre.y) <
        Math.hypot(point.x - centres[best].x, point.y - centres[best].y)
          ? i
          : best,
      0,
    );
  for (let i = 0; i < Math.max(0, Math.min(30, iterations)); i++) {
    const assignments = points.map(nearest);
    centres = centres.map((centre, group) => {
      const members = points.filter((_, index) => assignments[index] === group);
      return members.length
        ? {
            x: members.reduce((n, p) => n + p.x, 0) / members.length,
            y: members.reduce((n, p) => n + p.y, 0) / members.length,
          }
        : centre;
    });
  }
  return { centres, assignments: points.map(nearest) };
}

/** Rows are reference labels; columns are predictions. Return safe empty-set metrics. */
export function classificationMetrics(
  reference: readonly number[],
  predictions: readonly number[],
) {
  if (reference.length !== predictions.length)
    throw Error("prediction_count_mismatch");
  const matrix = [
    [0, 0],
    [0, 0],
  ];
  reference.forEach((value, i) => {
    if (![0, 1].includes(value) || ![0, 1].includes(predictions[i]))
      throw Error("invalid_class_label");
    matrix[value][predictions[i]]++;
  });
  const correct = matrix[0][0] + matrix[1][1];
  return {
    matrix,
    correct,
    total: reference.length,
    accuracy: reference.length ? correct / reference.length : 0,
  };
}

/** A regression prediction averages the k closest training readings, never test answers. */
export function nearestRegression(train: readonly XY[], x: number, k: number) {
  if (!train.length || !Number.isInteger(k) || k < 1)
    throw Error("invalid_neighbours");
  const near = [...train]
    .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))
    .slice(0, k);
  return near.reduce((sum, point) => sum + point.y, 0) / near.length;
}
export function meanSquaredError(
  reference: readonly XY[],
  predict: (x: number) => number,
) {
  return reference.length
    ? reference.reduce(
        (sum, point) => sum + (predict(point.x) - point.y) ** 2,
        0,
      ) / reference.length
    : 0;
}

// Original schematic measurements; colours/asset names are never model inputs.
export const ballSamples: Sample[] = Array.from({ length: 24 }, (_, i) => {
  const label = i % 2,
    variation = Math.floor(i / 2);
  return {
    id: `ball-${i}`,
    x: label ? 0.55 + (variation % 4) * 0.075 : 0.13 + (variation % 4) * 0.07,
    y: label
      ? 0.52 + Math.floor(variation / 4) * 0.12
      : 0.15 + Math.floor(variation / 4) * 0.11,
    label,
  };
});
export const bookPoints: XY[] = Array.from({ length: 24 }, (_, i) => {
  const group = i % 3,
    row = Math.floor(i / 3);
  return {
    x: [0.2, 0.5, 0.8][group] + ((row % 3) - 1) * 0.06,
    y: [0.25, 0.78, 0.3][group] + (Math.floor(row / 3) - 1) * 0.06,
  };
});
export const wateringTrain: XY[] = Array.from({ length: 17 }, (_, i) => ({
  x: i / 16,
  y: 0.18 + (i / 16) * 0.55 + [0.07, -0.09, 0.02, 0.1, -0.04][i % 5],
}));
export const wateringValidation: XY[] = Array.from({ length: 16 }, (_, i) => ({
  x: (i + 0.4) / 16,
  y: 0.18 + ((i + 0.4) / 16) * 0.55 + [0.01, -0.02, 0.015][i % 3],
}));
export const wateringTest: XY[] = Array.from({ length: 10 }, (_, i) => ({
  x: (i + 0.6) / 11,
  y: 0.18 + ((i + 0.6) / 11) * 0.55 + [0.02, -0.01][i % 2],
}));

export const fruitTraining: Sample[] = Array.from({ length: 25 }, (_, i) => {
  const x = 0.08 + (i % 5) * 0.2,
    y = 0.08 + Math.floor(i / 5) * 0.2;
  return {
    id: `teaching-fruit-${i}`,
    x,
    y,
    label: x * 0.55 + y * 0.45 > 0.53 ? 1 : 0,
  };
});
export const fruitReference: Sample[] = Array.from({ length: 24 }, (_, i) => {
  const x = 0.11 + (i % 6) * 0.15,
    y = 0.13 + Math.floor(i / 6) * 0.21;
  return {
    id: `test-fruit-${i}`,
    x,
    y,
    label: x * 0.55 + y * 0.45 > 0.53 ? 1 : 0,
  };
});

/** Estimate damage from nearby labelled teaching records; reference labels are excluded. */
export function damageProbability(point: XY) {
  const neighbours = [...fruitTraining]
    .sort(
      (a, b) =>
        Math.hypot(a.x - point.x, a.y - point.y) -
        Math.hypot(b.x - point.x, b.y - point.y),
    )
    .slice(0, 5);
  return (
    neighbours.reduce((sum, row) => sum + row.label, 0) / neighbours.length
  );
}
