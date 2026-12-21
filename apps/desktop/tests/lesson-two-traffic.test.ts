import { expect, test } from "vitest";
import {
  cameraPixels,
  predictCamera,
  simulateTraffic,
  trainCamera,
} from "../src/features/chapter-01/lesson-01-02/visual-learning/traffic";

test("image classification uses training measurements and responds to wrong labels", () => {
  const image = cameraPixels([40, 33, 26, 19, 12]);
  expect(predictCamera(image).label).toBe("busy");
  expect(predictCamera(image, trainCamera(true)).label).toBe("quiet");
  expect(predictCamera(cameraPixels([40])).label).toBe("quiet");
  expect(cameraPixels([-12]).reduce((a, b) => a + b, 0)).toBe(0);
});
test("shared arrivals, conservation and deterministic replay hold for both controllers", () => {
  for (const section of [2, 7, 8])
    for (const time of [0, 12, 18, 42, 80]) {
      const a = simulateTraffic(time, false, section),
        b = simulateTraffic(time, true, section);
      expect(a.arrivals).toBe(b.arrivals);
      expect(a.cars.length + a.cleared).toBe(a.arrivals);
      expect(b.cars.length + b.cleared).toBe(b.arrivals);
      expect(b).toEqual(simulateTraffic(time, true, section));
      for (const state of [a, b])
        for (const road of [0, 1]) {
          const cars = state.cars
            .filter((c) => c.road === road)
            .sort((x, y) => y.position - x.position);
          for (let i = 1; i < cars.length; i++)
            expect(
              cars[i - 1].position - cars[i].position,
            ).toBeGreaterThanOrEqual(6.999);
        }
    }
  expect(simulateTraffic(18, false, 2).green).toBe(1);
});
