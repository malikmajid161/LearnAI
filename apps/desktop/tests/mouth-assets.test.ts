// Checks packaged speech envelopes against every authored English segment. Owner: Majid.
import { expect, test } from "vitest";
import { guidedLessons } from "../src/features/guided-learning/catalog";
const banks = import.meta.glob(
  "../../../content/chapters/ch0[34]*/lesson*/audio/en/mouth-energy.json",
  { eager: true, import: "default" },
) as Record<string, { step_ms: number; clips: Record<string, number[]> }>;
test("all English narration has bounded, nonempty measured mouth activity", () => {
  const clips = Object.values(banks).flatMap((bank) =>
    Object.entries(bank.clips),
  );
  expect(clips).toHaveLength(48);
  for (const lesson of guidedLessons)
    for (const [i, section] of lesson.sections.entries()) {
      const energy = clips.find(([id]) => id === section.id)?.[1];
      expect(energy).toBeDefined();
      expect(
        energy!.every(
          (value) => Number.isFinite(value) && value >= 0 && value <= 1,
        ),
      ).toBe(true);
      expect(energy!.some((value) => value > 0.2)).toBe(true);
      expect(energy!.length * 80).toBeGreaterThanOrEqual(
        lesson.durations[i] - 160,
      );
    }
});
