import { expect, test } from "vitest";
import visual from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/strings.json";
import activity from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/strings.json";
import {
  practiceAction,
  createPractice,
} from "../src/features/chapter-01/activity/practice";

test("separate activity text is bilingual and cannot override scene text", () => {
  const keys = Object.keys(activity.strings);
  expect(keys.length).toBeGreaterThan(0);
  for (const key of keys) {
    expect(key in visual.strings).toBe(false);
    const entry = activity.strings[key as keyof typeof activity.strings];
    expect(entry.en.length).toBeGreaterThan(0);
    expect(entry.ur.length).toBeGreaterThan(0);
  }
  // The activity reducer is usable without mounting a scene or player.
  expect(practiceAction(createPractice(), { type: "restart" }).mission).toBe(0);
});
