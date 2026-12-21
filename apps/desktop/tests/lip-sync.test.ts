import { expect, test } from "vitest";
import { mouthAt, poseForViseme } from "../src/lip-sync";
import cues from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/voice/mouth-cues.json";
test("speech mouth events are real timestamped sequences, with silence and bilabial closure", () => {
  for (const events of Object.values(cues.clips)) {
    expect(events.length).toBeGreaterThan(0);
    expect(
      events.every(
        (c, i) =>
          c.at_ms >= 0 &&
          c.duration_ms >= 0 &&
          (!i || c.at_ms >= events[i - 1].at_ms),
      ),
    ).toBe(true);
  }
  expect(poseForViseme(0)).toBe("rest");
  expect(poseForViseme(21)).toBe("closed");
  expect(poseForViseme(18)).toBe("teeth");
});
test("mouth follows recorded cue times and rests outside speech, rather than oscillating on a timer", () => {
  const events = [
    { at_ms: 100, duration_ms: 150, viseme: 2 },
    { at_ms: 300, duration_ms: 100, viseme: 21 },
  ];
  expect(mouthAt(events, 0)).toBe("rest");
  expect(mouthAt(events, 180)).toBe("open");
  expect(mouthAt(events, 260)).toBe("rest");
  expect(mouthAt(events, 330)).toBe("closed");
  expect(mouthAt(events, 500)).toBe("rest");
});
