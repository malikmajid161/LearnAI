import { describe, expect, test } from "vitest";
import configFile from "../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_02_labels_and_datasets/widget-config/dataset-lab.json";
import stringsFile from "../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_02_labels_and_datasets/widget-config/strings.json";
import qualityConfigFile from "../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_03_data_quality_and_bias/widget-config/dataset-lab.json";
import qualityStringsFile from "../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_03_data_quality_and_bias/widget-config/strings.json";
import {
  createDatasetLabResult,
  getDatasetStatistics,
  predictNearestExample,
  validateDatasetLabConfig,
  type DatasetLabConfig,
  type DatasetLabStrings,
} from "../src/dataset-lab";

const config = configFile as unknown as DatasetLabConfig;
const strings = stringsFile.strings as DatasetLabStrings;
const qualityConfig = qualityConfigFile as unknown as DatasetLabConfig;
const qualityStrings = qualityStringsFile.strings as DatasetLabStrings;

describe("Chapter 2.2 editable labelled dataset", () => {
  test("config provides valid features, labels, examples, and bilingual guidance", () => {
    expect(() => validateDatasetLabConfig(config, strings)).not.toThrow();
    expect(config.examples).toHaveLength(6);
    expect(config.features.map((feature) => feature.id)).toEqual([
      "daylight",
      "humidity",
    ]);
  });

  test("nearest-example prediction is computed from the current rows", () => {
    const before = predictNearestExample(
      config.examples,
      config.features,
      config.query,
      config.labels,
      config.unknownThreshold,
    );
    expect(before).toMatchObject({
      labelId: "rainy",
      nearestExampleId: "ex-05",
      unknown: false,
    });

    const changed = config.examples.map((example) =>
      example.id === "ex-05" ? { ...example, labelId: "sunny" } : example,
    );
    const after = predictNearestExample(
      changed,
      config.features,
      config.query,
      config.labels,
      config.unknownThreshold,
    );
    expect(after).toMatchObject({
      labelId: "sunny",
      nearestExampleId: "ex-05",
      unknown: false,
    });
  });

  test("missing feature values reduce usable examples and update label counts", () => {
    const examples = config.examples.map((example) =>
      example.id === "ex-05"
        ? { ...example, values: { ...example.values, humidity: null } }
        : example,
    );
    expect(
      getDatasetStatistics(examples, config.features, config.labels),
    ).toEqual({
      totalRows: 6,
      usableRows: 5,
      missingCells: 1,
      labelCounts: { sunny: 3, rainy: 2 },
    });
  });

  test("reports Unknown when every example is missing or outside the distance threshold", () => {
    const missing = config.examples.map((example) => ({
      ...example,
      values: { daylight: null, humidity: null },
    }));
    const noExamples = predictNearestExample(
      missing,
      config.features,
      config.query,
      config.labels,
      config.unknownThreshold,
    );
    expect(noExamples).toMatchObject({
      labelId: null,
      nearestExampleId: null,
      distance: null,
      unknown: true,
    });
    const farAway = predictNearestExample(
      config.examples,
      config.features,
      config.query,
      config.labels,
      0.01,
    );
    expect(farAway).toMatchObject({
      labelId: null,
      nearestExampleId: "ex-05",
      unknown: true,
    });
  });

  test("completion result reports the computed classification and missing-data stats", () => {
    const prediction = predictNearestExample(
      config.examples,
      config.features,
      config.query,
      config.labels,
      config.unknownThreshold,
    );
    const stats = getDatasetStatistics(
      config.examples,
      config.features,
      config.labels,
    );
    expect(createDatasetLabResult(prediction, 2, stats)).toMatchObject({
      score: 1,
      attempts: 2,
      details: {
        predictionLabelId: "rainy",
        expectedLabelId: "rainy",
        nearestExampleId: "ex-05",
        usableExamples: 6,
        missingCells: 0,
      },
      outcomeId: "prediction_correct",
    });
  });

  test("rejects a feature with a non-positive range", () => {
    const invalid = {
      ...config,
      features: [{ ...config.features[0]!, max: 0 }, config.features[1]!],
    };
    expect(() => validateDatasetLabConfig(invalid, strings)).toThrow(
      /invalid dataset feature/,
    );
  });
});

describe("Chapter 2.3 data-quality starting scenario", () => {
  test("starts with a visible missing value and an uneven label distribution", () => {
    expect(() =>
      validateDatasetLabConfig(qualityConfig, qualityStrings),
    ).not.toThrow();
    expect(
      getDatasetStatistics(
        qualityConfig.examples,
        qualityConfig.features,
        qualityConfig.labels,
      ),
    ).toEqual({
      totalRows: 6,
      usableRows: 5,
      missingCells: 1,
      labelCounts: { sunny: 4, rainy: 1 },
    });
  });

  test("computes a prediction using only complete examples", () => {
    expect(
      predictNearestExample(
        qualityConfig.examples,
        qualityConfig.features,
        qualityConfig.query,
        qualityConfig.labels,
        qualityConfig.unknownThreshold,
      ),
    ).toMatchObject({
      labelId: "rainy",
      nearestExampleId: "ex-05",
      unknown: false,
    });
  });
});
