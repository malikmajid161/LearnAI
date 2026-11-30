import { describe, expect, test } from "vitest";
import configFile from "../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/guided-sort.json";
import stringsFile from "../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/strings.json";
import { validateGuidedSortConfig, type GuidedSortConfig, type WidgetStrings } from "../src/guided-sort";

const config = configFile as unknown as GuidedSortConfig;
const strings = stringsFile.strings as WidgetStrings;

describe("Lesson 1.1 guided sort content", () => {
  test("references known cards and zones with one task per card", () => {
    expect(() => validateGuidedSortConfig(config)).not.toThrow();
    expect(config.steps).toHaveLength(4);
    expect(config.zones.map((zone) => zone.id)).toEqual(["learns", "rules"]);
  });

  test("provides English and Roman Urdu for every configured activity string", () => {
    const ids = [
      config.titleId,
      config.subtitleId,
      config.guideTitleId,
      config.boardTitleId,
      config.progressId,
      config.showMeId,
      config.replayId,
      config.hintButtonId,
      config.eyebrowId,
      config.whyLabelId,
      config.keyboardHelpId,
      config.demoPrefixId,
      config.dragHintId,
      config.dropHereId,
      config.cardsLabelId,
      config.progressLabelId,
      config.attemptsLabelId,
      config.accessibleFooterId,
      config.correctFeedbackId,
      config.completionTitleId,
      config.completionActionId,
      config.completionWhyId,
      config.completionBoardId,
      config.keyboardPickedId,
      config.keyboardCancelledId,
      ...config.cards.flatMap((card) => [card.labelId, card.descriptionId]),
      ...config.zones.flatMap((zone) => [zone.labelId, zone.descriptionId]),
      ...config.steps.flatMap((step) => [step.actionId, step.whyId, step.hintId]),
    ];

    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(strings[id]?.en, `${id} English`).toBeTruthy();
      expect(strings[id]?.ur, `${id} Roman Urdu`).toBeTruthy();
    }
  });

  test("rejects a step that references an unknown drop zone", () => {
    const invalid = {
      ...config,
      steps: config.steps.map((step, index) =>
        index === 0 ? { ...step, correctZoneId: "missing-zone" } : step,
      ),
    };
    expect(() => validateGuidedSortConfig(invalid)).toThrow(/unknown card or zone/);
  });
});
