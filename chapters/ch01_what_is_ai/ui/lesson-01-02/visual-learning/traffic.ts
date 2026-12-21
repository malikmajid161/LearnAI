// Traffic implementation. Owner: Majid.
export type Demand = "quiet" | "busy";
export type Car = { id: number; road: 0 | 1; position: number };
export type TrafficState = {
  cars: Car[];
  arrivals: number;
  cleared: number;
  green: 0 | 1;
  remaining: number;
  demand: Demand;
  measurement: number;
  means: Record<Demand, number>;
};

/** Synthetic camera data; the model reads pixels, never car IDs or target labels. */
export function cameraPixels(positions: readonly number[]) {
  const pixels = new Array<number>(32 * 8).fill(0);
  for (const position of positions) {
    if (position < 0) continue;
    const x = Math.max(0, Math.min(29, Math.round((position / 48) * 29)));
    for (let row = 2; row < 6; row++)
      for (let col = x; col < x + 3; col++) pixels[row * 32 + col] = 1;
  }
  return pixels;
}
export const trainingImages = [
  { positions: [40], label: "quiet" as Demand },
  { positions: [40, 28], label: "quiet" as Demand },
  { positions: [40, 33, 26, 19, 12], label: "busy" as Demand },
  { positions: [40, 33, 26, 19, 12, 5], label: "busy" as Demand },
];
/** Train Camera at this module boundary. */
export function trainCamera(swapped = false) {
  const means = { quiet: 0, busy: 0 },
    counts = { quiet: 0, busy: 0 };
  for (const example of trainingImages) {
    const label = swapped
      ? example.label === "quiet"
        ? "busy"
        : "quiet"
      : example.label;
    means[label] += cameraPixels(example.positions).reduce(
      (sum, value) => sum + value,
      0,
    );
    counts[label]++;
  }
  means.quiet /= counts.quiet;
  means.busy /= counts.busy;
  return means;
}
/** Predict Camera at this module boundary. */
export function predictCamera(
  pixels: readonly number[],
  means = trainCamera(),
) {
  const measurement = pixels.reduce((sum, value) => sum + value, 0);
  return {
    measurement,
    label:
      Math.abs(measurement - means.quiet) <= Math.abs(measurement - means.busy)
        ? ("quiet" as Demand)
        : ("busy" as Demand),
  };
}
/** Deterministic shared traffic physics for both controllers and replay/seek. */
export function simulateTraffic(
  seconds: number,
  adaptive: boolean,
  section = 1,
  traffic: "quiet" | "rush" = section >= 3 ? "rush" : "quiet",
): TrafficState {
  let cars: Car[] = [],
    arrivals = 0,
    cleared = 0,
    green: 0 | 1 = 0,
    until = 12;
  const means = trainCamera(section === 8);

  const countAt = (road: 0 | 1) =>
    cars
      .filter((car) => car.road === road && car.position <= 33)
      .map((car) => car.position);
  for (
    let tick = 0;
    tick <= Math.floor(Math.max(0, Math.min(120, seconds)) * 10);
    tick++
  ) {
    const time = tick / 10;
    const eastEvery = traffic === "rush" ? 14 : 30;
    if (tick % eastEvery === 0)
      cars.push({ id: arrivals++, road: 0, position: -12 });
    if ((tick + 9) % 46 === 0)
      cars.push({ id: arrivals++, road: 1, position: -12 });
    if (time >= until) {
      green = green === 0 ? 1 : 0;
      const demand = predictCamera(cameraPixels(countAt(green)), means).label;
      until = time + (adaptive && section >= 7 && demand === "busy" ? 20 : 12);
    }
    const next: Car[] = [];
    for (const road of [0, 1] as const) {
      let ahead = 150;
      for (const car of cars
        .filter((car) => car.road === road)
        .sort((a, b) => b.position - a.position)) {
        const stop = green !== road && car.position <= 33 ? 33 : 150;
        const position = Math.min(car.position + 1, ahead - 7, stop);
        ahead = position;
        if (position > 105) cleared++;
        else next.push({ ...car, position });
      }
    }
    cars = next;
  }
  // Interpolate within a physics tick for smooth rendering without crossing a stop line or another car.
  const fraction = (Math.max(0, Math.min(120, seconds)) * 10) % 1;
  const interpolated: Car[] = [];
  for (const road of [0, 1] as const) {
    let ahead = 150;
    for (const car of cars
      .filter((car) => car.road === road)
      .sort((a, b) => b.position - a.position)) {
      const stop = green !== road && car.position <= 33 ? 33 : 150;
      const position = Math.min(105, car.position + fraction, ahead - 7, stop);
      interpolated.push({ ...car, position });
      ahead = position;
    }
  }
  cars = interpolated;
  const observation = predictCamera(cameraPixels(countAt(0)), means);
  return {
    cars,
    arrivals,
    cleared,
    green,
    remaining: Math.max(0, until - seconds),
    demand: observation.label,
    measurement: observation.measurement,
    means,
  };
}
