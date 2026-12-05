import { describe, expect, it } from "vitest";
import { createPlayer } from "@learnai/player";
import { World } from "@learnai/stage/world";
import { introductionScene } from "../src/features/chapter-01/visual-learning/AIIntroduction";
import content from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/introduction.json";

describe("AI introduction playback", () => {
  it("uses the revised bilingual dialogue, preserves pause and does not play old USB clips", () => {
    const world = new World();
    const scene = introductionScene();
    const strings = Object.fromEntries(
      content.sections.flatMap((section) =>
        section.lines.map((line, i) => [`intro.${section.id}.${i}`, line.text]),
      ),
    );
    const audioCalls: string[] = [];
    const defects: string[] = [];
    const player = createPlayer({
      scene,
      strings: { schema_version: 1, strings },
      lang: "en",
      stage: {
        setup: (start) => world.setup(start),
        snapshot: () => world.snapshot(),
        restore: (data) => world.restore(data),
        perform: (action) => world.perform(action),
        setTimeScale: (scale) => world.setTimeScale(scale),
      },
      widgets: { mount: () => ({ unmount() {} }) },
      audio: {
        play: (id) => {
          audioCalls.push(id);
        },
        pause() {},
        resume() {},
        stop() {},
        setRate() {},
        durationMs: () => null,
      },
      progress: { emit() {} },
      context: { publish() {} },
      identity: {
        studentId: "test",
        pcId: "test",
        newId: () => "test-id",
        now: () => "2026-11-26T00:00:00Z",
      },
      log: (defect) => defects.push(defect.code),
    });
    player.start();
    expect(player.getState().caption).toBe(
      content.sections[0].lines[0].text.en,
    );
    player.pause();
    const paused = player.getState();
    player.tick(5000);
    expect(player.getState().clockMs).toBe(paused.clockMs);
    player.setLang("ur");
    expect(player.getState().beatId).toBe(paused.beatId);
    expect(player.getState().caption).toBe(
      content.sections[0].lines[0].text.ur,
    );
    expect(audioCalls.every((id) => id.startsWith("intro."))).toBe(true);
    expect(defects).toContain("audio_missing");
    player.destroy();
  });
});
