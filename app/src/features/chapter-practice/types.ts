export type Copy = { en: string; ur: string };
export type PracticeActivity = {
  id: string;
  chapter: number;
  lesson: string;
  title: Copy;
  goal: Copy;
  input: Copy;
  metric: Copy;
  why: Copy;
  min: number;
  max: number;
  step: number;
  initial: number;
  suggested: number;
  model:
    | "examples"
    | "traffic"
    | "traffic-labels"
    | "sport-share"
    | "art-share"
    | "cold-start"
    | "average"
    | "pixels"
    | "recycling"
    | "missing"
    | "coverage"
    | "training"
    | "wrong-labels"
    | "split"
    | "groups"
    | "iterations"
    | "test-size"
    | "balanced"
    | "false-alarms"
    | "misses"
    | "fit";
};
export type Measurement = {
  value: number;
  bars: { label: Copy; value: number }[];
  note?: Copy;
};
export type Direction = "up" | "down" | "same";
export const directionOf = (before: number, after: number): Direction =>
  Math.abs(after - before) < 1e-8 ? "same" : after > before ? "up" : "down";
