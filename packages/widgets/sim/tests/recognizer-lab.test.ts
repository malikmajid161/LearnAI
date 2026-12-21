import { describe, expect, test } from "vitest";
import configFile from "../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/recognizer-lab.json";
import stringsFile from "../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/strings.json";
import {
  validateRecognizerLabConfig,
  type RecognizerLabConfig,
  type WidgetStrings,
} from "../src/index";

const config = configFile as unknown as RecognizerLabConfig;
const strings = stringsFile.strings as WidgetStrings;

describe("Lesson 1.1 recognizer lab content", () => {
  test("has a two-feature dataset and familiar, unfamiliar and Unknown cases", () => {
    expect(() => validateRecognizerLabConfig(config)).not.toThrow();
    expect(config.features).toHaveLength(2);
    expect(config.examples.map((example) => example.label)).toEqual(["ball", "star"]);
    expect(config.testCases.map((testCase) => testCase.label)).toEqual(["star", "ball", "Unknown"]);
  });

  test("has both translations for each string referenced by the recognizer", () => {
    const ids = [
      config.titleId,
      config.subtitleId,
      config.guideTitleId,
      config.progressId,
      config.progressLabelId,
      config.featuresTitleId,
      config.examplesTitleId,
      config.resultTitleId,
      config.thresholdId,
      config.guessPromptId,
      config.runButtonId,
      config.addExampleId,
      config.nextButtonId,
      config.replayId,
      config.feedbackCorrectId,
      config.feedbackIncorrectId,
      config.feedbackUnknownId,
      config.resultGuessId,
      config.resultModelId,
      config.resultClosestId,
      config.resultDistanceId,
      config.resultExpectedId,
      config.completeTitleId,
      config.completeBodyId,
      config.finishButtonId,
      config.objectLabelId,
      config.experimentHintId,
      config.offlineId,
      config.unknownLabelId,
      ...config.labels.map((label) => label.labelId),
      ...config.features.map((feature) => feature.labelId),
      ...config.testCases.flatMap((testCase) => [
        testCase.labelId,
        testCase.descriptionId,
        testCase.promptId,
        testCase.whyId,
      ]),
    ];

    for (const id of ids) {
      expect(strings[id]?.en, `${id} English`).toBeTruthy();
      expect(strings[id]?.ur, `${id} Roman Urdu`).toBeTruthy();
    }
  });

  test("rejects feature vectors with the wrong width", () => {
    const invalid = {
      ...config,
      testCases: config.testCases.map((testCase, index) =>
        index === 0 ? { ...testCase, features: [0.2] } : testCase,
      ),
    };
    expect(() => validateRecognizerLabConfig(invalid)).toThrow(/wrong feature count/);
  });
});
