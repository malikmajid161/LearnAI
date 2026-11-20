import { describe, it, expect } from "vitest";
import Ajv from "ajv";
import schema from "../../../content/scenes.schema.json";
import script from "../../../content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/scenes.json";
import en from "../../../content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/i18n/en.json";
import ur from "../../../content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/i18n/ur.json";
describe("chapter data", () => {
  it("validates real scene JSON against the command schema", () =>
    expect(new Ajv().validate(schema, script)).toBe(true));
  it("rejects a script that embeds a predicted answer", () => {
    const invalid = structuredClone(script);
    const prediction = invalid.scenes[1].commands.find(
      (c) => c.type === "predict",
    )!;
    Object.assign(prediction, { answer: 1 });
    expect(new Ajv().validate(schema, invalid)).toBe(false);
  });
  it("bundles matching non-empty English and Urdu dialogue keys", () => {
    expect(Object.keys(en)).toEqual(Object.keys(ur));
    expect(Object.values(ur).every(Boolean)).toBe(true);
  });
});
