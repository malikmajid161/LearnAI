import { describe, expect, test } from "vitest";
import configFile from "../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_01_types_of_data/widget-config/data-type-explorer.json";
import stringsFile from "../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_01_types_of_data/widget-config/strings.json";
import {
  answerDataTypeExample,
  createDataTypeExplorerResult,
  createDataTypeExplorerState,
  DATA_TYPES,
  validateDataTypeExplorerConfig,
  type DataTypeExplorerConfig,
  type ExplorerStrings,
} from "../src/data-type-explorer";

const config = configFile as unknown as DataTypeExplorerConfig;
const strings = stringsFile.strings as ExplorerStrings;

describe("Chapter 2.1 data type explorer", () => {
  test("config covers number, text, image, sound, and table with bilingual guidance", () => {
    expect(() => validateDataTypeExplorerConfig(config, strings)).not.toThrow();
    expect(new Set(config.examples.map((example) => example.type))).toEqual(
      new Set(DATA_TYPES),
    );
    expect(
      config.examples.find((example) => example.type === "table")?.sampleRows,
    ).toHaveLength(3);
  });

  test("an incorrect choice gives retry state without advancing the lesson", () => {
    const state = createDataTypeExplorerState();
    const next = answerDataTypeExample(state, config.examples[0]!, "text");
    expect(next.currentIndex).toBe(0);
    expect(next.triesForCurrent).toBe(1);
    expect(next.feedback).toBe("try-again");
    expect(next.attempts).toBe(1);
    expect(state.attempts).toBe(0);
  });

  test("a correct retry advances but does not count as first-try correct", () => {
    let state = answerDataTypeExample(
      createDataTypeExplorerState(),
      config.examples[0]!,
      "text",
    );
    state = answerDataTypeExample(state, config.examples[0]!, "number");
    expect(state.currentIndex).toBe(1);
    expect(state.correctOnFirstTry).toBe(0);
    expect(state.answers.temperature).toBe("number");
    expect(state.feedback).toBe("correct");
  });

  test("result score reflects first-try answers and reports the real retry count", () => {
    let state = createDataTypeExplorerState();
    for (const example of config.examples)
      state = answerDataTypeExample(state, example, example.type);
    const result = createDataTypeExplorerResult(state, config.examples.length);
    expect(result).toMatchObject({
      score: 1,
      attempts: 5,
      details: { correctOnFirstTry: 5, total: 5, wrongAttempts: 0 },
      outcomeId: "explorer_complete",
    });
  });

  test("rejects missing bilingual strings and a table without rows", () => {
    const missingLanguage = {
      ...strings,
      [config.titleId]: { en: "Title", ur: "" },
    };
    expect(() =>
      validateDataTypeExplorerConfig(config, missingLanguage),
    ).toThrow(/needs English and Roman Urdu/);
    const noRows = {
      ...config,
      examples: config.examples.map((example) =>
        example.type === "table" ? { ...example, sampleRows: [] } : example,
      ),
    };
    expect(() => validateDataTypeExplorerConfig(noRows, strings)).toThrow(
      /needs at least two cells per row/,
    );
  });
});
