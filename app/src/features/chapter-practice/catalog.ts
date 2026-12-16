import type { PracticeActivity } from "./types";
import authored from "./activities.json";
export const practiceActivities = authored as PracticeActivity[];
export const practiceHref = (activity: PracticeActivity) =>
  `#/lesson/${activity.lesson}/activity/${activity.id}`;
