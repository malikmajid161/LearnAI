import { describe, it, expect } from "vitest";
import { Perceptron } from "./perceptron";
import { ModelService } from "./service";
import script from "../../../content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/scenes.json";
import type { Mango, Events } from "../engine/types";
const data = script.dataset as Mango[];
describe("real seeded perceptron", () => {
  it("reproduces seed 42 exactly and changes on another seed", () => {
    expect(new Perceptron(42, data).state()).toEqual(
      new Perceptron(42, data).state(),
    );
    expect(new Perceptron(43, data).state()).not.toEqual(
      new Perceptron(42, data).state(),
    );
  });
  it("applies the exact supervised update equation", () => {
    const model = new Perceptron(42, data);
    model.setWeights({ w1: 0, w2: 0, b: -1 });
    const point = data[5],
      step = model.trainStep(5);
    expect(step.error).toBe(1);
    expect(step.w1).toBeCloseTo(0.18 * point.color, 12);
    expect(step.w2).toBeCloseTo(0.18 * point.size, 12);
    expect(step.b).toBeCloseTo(-0.82, 12);
  });
  it("learns all ten examples without hard-coded answers", () => {
    const model = new Perceptron(42, data);
    for (let round = 0; round < 100 && model.state().mistakes; round++)
      data.forEach((_, i) => model.trainStep(i));
    expect(model.state().mistakes).toBe(0);
    expect(model.state().accuracy).toBe(1);
    expect(model.predict({ id: "unseen", color: 0.9, size: 0.8 }).label).toBe(
      1,
    );
  });
  it("changing real weights changes the prediction", () => {
    const model = new Perceptron(42, data);
    model.setWeights({ w1: 1, w2: 1, b: -1 });
    expect(model.predict({ id: "test", color: 0.8, size: 0.8 }).label).toBe(1);
    model.setWeights({ w1: -1, w2: -1, b: 0 });
    expect(model.predict({ id: "test", color: 0.8, size: 0.8 }).label).toBe(0);
  });
  it("changing supplied labels changes the training outcome", () => {
    const a = new Perceptron(42, data),
      b = new Perceptron(
        42,
        data.map((m) => ({ ...m, label: (1 - m.label) as 0 | 1 })),
      );
    for (let i = 0; i < 50; i++)
      data.forEach((_, j) => {
        a.trainStep(j);
        b.trainStep(j);
      });
    expect(a.predict({ id: "t", color: 0.9, size: 0.8 }).label).not.toBe(
      b.predict({ id: "t", color: 0.9, size: 0.8 }).label,
    );
  });
  it("rejects invalid features, duplicate ids, invalid labels and weights", () => {
    expect(() => new Perceptron(42, [{ ...data[0], color: NaN }])).toThrow();
    expect(() => new Perceptron(42, [data[0], data[0]])).toThrow();
    expect(() => new Perceptron(42, [{ ...data[0], label: 2 as 0 }])).toThrow();
    expect(() =>
      new Perceptron().setWeights({ w1: Infinity, w2: 0, b: 0 }),
    ).toThrow();
  });
  it("reports the exact zero-score tie as class 1", () => {
    const model = new Perceptron();
    model.setWeights({ w1: 0, w2: 0, b: 0 });
    expect(model.predict({ id: "zero", color: 0, size: 0 }).label).toBe(1);
  });
  it("emits a weights_updated event for every step, including correct ones", async () => {
    const events: { event: keyof Events; payload: unknown }[] = [];
    const model = new ModelService((event, payload) =>
      events.push({ event, payload }),
    );
    await model.reset(42, data);
    await model.trainStep(0);
    await model.trainStep(1);
    await model.predict({ id: "p", color: 0.8, size: 0.8 });
    expect(events.filter((e) => e.event === "weights_updated")).toHaveLength(2);
    expect(events.some((e) => e.event === "prediction")).toBe(true);
  });
});
