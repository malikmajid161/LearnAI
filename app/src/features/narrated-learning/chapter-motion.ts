export type ChapterWorld = 1 | 2 | 3 | 4 | 5 | 6 | 8 | 9 | 10;
export type SceneProp = "card" | "bottle" | "leaf" | "ball" | "fruit" | "book";
export type ChapterMotion = {
  phase: number;
  reach: number;
  travel: number;
  returnHome: number;
  carried: boolean;
  placed: boolean;
  inspect: number;
  activeActor: "human" | "robot";
};

const ramp = (value: number, begin: number, end: number) => {
  const t = Math.max(0, Math.min(1, (value - begin) / (end - begin)));
  return t * t * (3 - 2 * t);
};

/** One deterministic task, then a held result. No wall-clock or random animation. */
export function chapterMotion(
  chapter: ChapterWorld,
  clock: number,
  duration: number,
): ChapterMotion {
  const phase = Math.max(0, Math.min(1, clock / Math.max(1, duration)));
  return {
    phase,
    reach: ramp(phase, 0.12, 0.25) * (1 - ramp(phase, 0.7, 0.82)),
    travel: ramp(phase, 0.28, 0.56),
    returnHome: ramp(phase, 0.8, 0.98),
    carried: phase >= 0.25 && phase < 0.68,
    placed: phase >= 0.68,
    inspect: ramp(phase, 0.5, 0.66) * (1 - ramp(phase, 0.8, 0.94)),
    activeActor: chapter === 3 ? "robot" : "human",
  };
}

export function storyProp(visual: string): SceneProp {
  if (
    /garden|leaf|sun|shade|coverage|group|missing|duplicate|quality|improved/.test(
      visual,
    )
  )
    return "leaf";
  if (/container|recycl|features|label|nearest|repair/.test(visual))
    return "bottle";
  return "card";
}
