// Computes the small watering network used by Chapter 5 from real numbers; nothing is scripted. Owner: Majid.
export type Layer = { weights: number[][]; biases: number[] };
export type Network = { layers: Layer[] };
export type Row = { inputs: number[]; target: number };
export type Pass = { sums: number[][]; outputs: number[][] };
export type EpochRecord = { epoch: number; loss: number };

export const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));

/** Starting network for the lesson: temperature and dryness feed two hidden units, then one output. */
export const wateringNetwork = (): Network => ({
  layers: [
    {
      weights: [
        [0.5, -0.4],
        [0.3, 0.8],
      ],
      biases: [0.1, -0.2],
    },
    { weights: [[0.6, -0.3]], biases: [0.05] },
  ],
});

/** Inputs are temperature and soil dryness scaled 0–1; target 1 means "water the plant". */
export const wateringRows: readonly Row[] = [
  { inputs: [0.2, 0.1], target: 0 },
  { inputs: [0.3, 0.2], target: 0 },
  { inputs: [0.8, 0.2], target: 0 },
  { inputs: [0.5, 0.4], target: 0 },
  { inputs: [0.4, 0.8], target: 1 },
  { inputs: [0.7, 0.9], target: 1 },
  { inputs: [0.9, 0.7], target: 1 },
  { inputs: [0.6, 0.85], target: 1 },
];

export const cloneNetwork = (network: Network): Network => ({
  layers: network.layers.map((layer) => ({
    weights: layer.weights.map((row) => [...row]),
    biases: [...layer.biases],
  })),
});

/** One forward pass: each unit sums weight × input plus bias, then applies the sigmoid. */
export function forward(network: Network, inputs: readonly number[]): Pass {
  const sums: number[][] = [];
  const outputs: number[][] = [[...inputs]];
  for (const layer of network.layers) {
    const previous = outputs[outputs.length - 1];
    if (layer.weights.some((row) => row.length !== previous.length))
      throw Error("shape_mismatch");
    const layerSums = layer.weights.map(
      (row, unit) =>
        row.reduce((sum, weight, i) => sum + weight * previous[i], 0) +
        layer.biases[unit],
    );
    sums.push(layerSums);
    outputs.push(layerSums.map(sigmoid));
  }
  return { sums, outputs };
}

export const predict = (network: Network, inputs: readonly number[]) =>
  forward(network, inputs).outputs.at(-1)![0];

/** Mean squared difference between the network output and the known answer. */
export function loss(network: Network, rows: readonly Row[]) {
  if (!rows.length) throw Error("empty_training_data");
  return (
    rows.reduce(
      (sum, row) => sum + (predict(network, row.inputs) - row.target) ** 2,
      0,
    ) / rows.length
  );
}

/** Share of rows whose output lands on the correct side of 0.5. */
export const accuracy = (network: Network, rows: readonly Row[]) =>
  rows.filter((row) => (predict(network, row.inputs) >= 0.5 ? 1 : 0) === row.target)
    .length / rows.length;

/** One full pass: a small update after every row using the gradient of the squared error. */
export function trainEpoch(network: Network, rows: readonly Row[], rate: number) {
  const next = cloneNetwork(network);
  for (const row of rows) {
    const pass = forward(next, row.inputs);
    let deltas: number[] = [];
    for (let l = next.layers.length - 1; l >= 0; l--) {
      const out = pass.outputs[l + 1];
      deltas =
        l === next.layers.length - 1
          ? out.map((o, u) => 2 * (o - row.target) * o * (1 - o) * (u === 0 ? 1 : 0))
          : out.map(
              (o, u) =>
                next.layers[l + 1].weights.reduce(
                  (sum, weights, v) => sum + weights[u] * deltas[v],
                  0,
                ) *
                o *
                (1 - o),
            );
      const before = pass.outputs[l];
      next.layers[l].weights = next.layers[l].weights.map((weights, u) =>
        weights.map((weight, i) => weight - rate * deltas[u] * before[i]),
      );
      next.layers[l].biases = next.layers[l].biases.map(
        (bias, u) => bias - rate * deltas[u],
      );
    }
  }
  return next;
}

/** Repeats complete passes and records the measured loss after each one. */
export function train(
  network: Network,
  rows: readonly Row[],
  rate: number,
  epochs: number,
) {
  if (!(rate > 0 && rate <= 5) || !Number.isInteger(epochs) || epochs < 0 || epochs > 2000)
    throw Error("invalid_training_settings");
  let current = cloneNetwork(network);
  const records: EpochRecord[] = [{ epoch: 0, loss: loss(current, rows) }];
  for (let epoch = 1; epoch <= epochs; epoch++) {
    current = trainEpoch(current, rows, rate);
    records.push({ epoch, loss: loss(current, rows) });
  }
  return { network: current, records };
}
