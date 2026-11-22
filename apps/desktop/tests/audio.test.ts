import { afterEach, expect, test, vi } from "vitest";
import { OfflineAudio } from "../src/audio";
class FakeAudio extends EventTarget {
  src = "";
  muted = false;
  preload = "";
  currentTime = 0;
  duration = 5;
  readyState = 1;
  playbackRate = 1;
  defaultPlaybackRate = 1;
  paused = true;
  ended = false;
  nextPlay: Promise<void> = Promise.resolve();
  play() {
    this.paused = false;
    return this.nextPlay;
  }
  pause() {
    this.paused = true;
  }
  load() {}
  removeAttribute() {
    this.src = "";
  }
}
afterEach(() => vi.unstubAllGlobals());
function port() {
  vi.stubGlobal("Audio", FakeAudio);
  const audio = new OfflineAudio(
    [
      { id: "one", path: "one.mp3", duration_ms: 5000, speaker: "teacher" },
      { id: "two", path: "two.mp3", duration_ms: 5000, speaker: "student" },
    ],
    { "one.mp3": "/assets/one.mp3", "two.mp3": "/assets/two.mp3" },
    () => 1000,
    () => {},
  );
  return { audio, element: audio.element as unknown as FakeAudio };
}
test("lip shapes follow audio position through pause, rate and mute", () => {
  const { audio, element } = port();
  audio.setMouthCues({
    one: [
      { at_ms: 0, duration_ms: 400, viseme: 2 },
      { at_ms: 400, duration_ms: 400, viseme: 21 },
    ],
  });
  audio.play("one", "en");
  element.currentTime = 0.2;
  expect(audio.mouthPose()).toBe("open");
  audio.setRate(2);
  expect(audio.mouthPose()).toBe("open");
  element.currentTime = 0.5;
  expect(audio.mouthPose()).toBe("closed");
  audio.pause();
  expect(audio.mouthPose()).toBe("rest");
  audio.resume();
  expect(audio.mouthPose()).toBe("closed");
  audio.setEnabled(false);
  expect(audio.mouthPose()).toBe("rest");
});
test("offline audio follows pause, speed and mute; Urdu never plays English", () => {
  const { audio, element } = port();
  audio.setRate(1.5);
  audio.play("one", "en");
  expect(element.src).toBe("/assets/one.mp3");
  expect(element.playbackRate).toBe(1.5);
  audio.pause();
  expect(element.paused).toBe(true);
  audio.resume();
  expect(element.paused).toBe(false);
  audio.setEnabled(false);
  expect(element.muted).toBe(true);
  audio.play("two", "en");
  expect(element.playbackRate).toBe(1.5);
  audio.play("one", "ur");
  expect(element.src).toBe("");
  expect(audio.getStatus()).toBe("ur-pending");
});
test("late rejection from an obsolete clip cannot block the current clip", async () => {
  const { audio, element } = port();
  let reject!: (error: Error) => void;
  element.nextPlay = new Promise<void>((_, r) => {
    reject = r;
  });
  audio.play("one", "en");
  element.nextPlay = Promise.resolve();
  audio.play("two", "en");
  reject(new Error("obsolete"));
  await Promise.resolve();
  expect(audio.getStatus()).not.toBe("blocked");
});
test("current playback failure is visible and animation drift can be corrected", async () => {
  const { audio, element } = port();
  element.nextPlay = Promise.reject(new Error("gesture required"));
  audio.play("one", "en");
  await Promise.resolve();
  expect(audio.getStatus()).toBe("blocked");
  element.nextPlay = Promise.resolve();
  audio.resume();
  audio.sync(2500);
  expect(element.currentTime).toBe(1.5);
});

test("Urdu selection uses its own bundled clip duration and energy mouth timing", () => {
  vi.stubGlobal("Audio", FakeAudio);
  const audio = new OfflineAudio(
    [
      { id: "one", path: "en.mp3", duration_ms: 5000, speaker: "teacher" },
      {
        id: "one",
        language: "ur",
        path: "ur.mp3",
        duration_ms: 3200,
        speaker: "teacher",
      },
    ],
    { "en.mp3": "/en.mp3", "ur.mp3": "/ur.mp3" },
    () => 0,
    () => {},
  );
  audio.setMouthCues({
    "ur/one": [
      { at_ms: 0, duration_ms: 200, viseme: 2 },
      { at_ms: 200, duration_ms: 200, viseme: 0 },
    ],
  });
  audio.play("one", "ur");
  expect(audio.element.src).toBe("/ur.mp3");
  expect(audio.durationMs("one", "ur")).toBe(3200);
  audio.element.currentTime = 0.1;
  expect(audio.mouthPose()).toBe("open");
  audio.pause();
  expect(audio.mouthPose()).toBe("rest");
  audio.resume();
  audio.element.currentTime = 0.3;
  expect(audio.mouthPose()).toBe("rest");
  audio.play("one", "en");
  expect(audio.element.src).toBe("/en.mp3");
  expect(audio.durationMs("one", "en")).toBe(5000);
});
