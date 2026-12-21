// @vitest-environment jsdom
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { StudentDetail } from "../../../app/src/features/access/StudentDetail";
import { engagement, lessonTimes, markMedia, startLearningTimer } from "../../../app/src/features/access/learning-time";

const student = { role: "student", id: "029", name: "Test", classId: "test" } as const;
afterEach(() => {
  markMedia(false);
  localStorage.clear();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("pauses unattended playback once, separates away time and resumes after input", () => {
  vi.useFakeTimers();
  location.hash = "#/lesson/1.1";
  const focus = vi.spyOn(document, "hasFocus").mockReturnValue(true);
  const pause = vi.fn();
  const stop = startLearningTimer(student);
  markMedia(true, pause);
  vi.advanceTimersByTime(48000);
  expect(pause).toHaveBeenCalledTimes(1);
  focus.mockReturnValue(false);
  vi.advanceTimersByTime(2000);
  focus.mockReturnValue(true);
  window.dispatchEvent(new Event("pointerdown"));
  markMedia(true, pause);
  vi.advanceTimersByTime(3000);
  stop();
  const time = lessonTimes(student)["1.1"];
  expect(time).toMatchObject({ watched: 47, idle: 4, active: 0, away: 2 });
  expect(engagement(time)).toBeCloseTo(47 / 53);
});

it("shows idle in summary and lesson without rounding incomplete engagement to 100%", () => {
  vi.stubGlobal("React", React);
  const time = { watched: 999, idle: 1, active: 0, away: 0, touches: 0, last: 0 };
  const html = renderToStaticMarkup(<StudentDetail name="Test" id="029" activities={0}
    quiz={null} lastActive={0} rows={[{ lesson: "1.1", done: false, time }]}
    onClose={() => {}} t={en => en} />);
  expect(html.match(/>Idle</g)).toHaveLength(2);
  expect(html.match(/>1s</g)).toHaveLength(2);
  expect(html.match(/>99%</g)).toHaveLength(2);
});

it("adds time to a previous device record without changing other saved progress", () => {
  vi.useFakeTimers();
  location.hash = "#/lesson/1.1";
  vi.spyOn(document, "hasFocus").mockReturnValue(true);
  localStorage.setItem("learnai.device.v1", "old-device");
  const prefix = 'learnai.dashboard.v1.["test","student","029"].time.';
  localStorage.setItem(prefix + "1.1.old-device", JSON.stringify({ w: 48, a: 2, i: 5, o: 1, x: 2, at: 42 }));
  const other = prefix + "1.2.old-device";
  const saved = JSON.stringify({ w: 127, a: 21, i: 0, o: 0, x: 8, at: 43 });
  localStorage.setItem(other, saved);
  const stop = startLearningTimer(student);
  vi.advanceTimersByTime(3000);
  stop();
  expect(lessonTimes(student)["1.1"]).toMatchObject({ watched: 48, active: 5, idle: 5, away: 1, touches: 2 });
  expect(localStorage.getItem(other)).toBe(saved);
});
