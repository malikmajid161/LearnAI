// @vitest-environment jsdom
import { expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Scene,
  recyclingMotion,
} from "../src/features/chapter-02/visual-learning/Scene";
import { LessonPlayer } from "../src/features/chapter-02/visual-learning/LessonPlayer";
import { lessons } from "../src/features/chapter-02/content";

test("workshop pauses deterministically, follows narration duration and holds its final pose", () => {
  expect(recyclingMotion(5000, 10000)).toEqual(recyclingMotion(10000, 20000));
  expect(recyclingMotion(20000, 10000)).toEqual(recyclingMotion(10000, 10000));
  expect(recyclingMotion(-1, 10000).p).toBe(0);
  expect(recyclingMotion(5000, 10000).y).toBeLessThan(
    recyclingMotion(0, 10000).y,
  );
});
test("changing teaching label changes the actual computed destination; Urdu stage is not mirrored", () => {
  const normal = renderToStaticMarkup(
    <Scene lesson={2} view="model" lang="en" clock={12000} duration={12000} />,
  );
  const changed = renderToStaticMarkup(
    <Scene
      lesson={2}
      view="explore"
      lang="en"
      clock={12000}
      duration={12000}
    />,
  );
  expect(normal).toContain("translate(628 265)");
  expect(changed).toContain("translate(748 265)");
  const urdu = renderToStaticMarkup(
    <Scene lesson={2} view="model" lang="ur" clock={12000} duration={12000} />,
  );
  expect(urdu).toContain("translate(628 265)");
  expect(urdu).toContain("بوتل");
  expect(urdu).not.toContain("scale(-1");
});
test("playback is before explanatory reading and checkpoint; preferences start collapsed", () => {
  localStorage.clear();
  const markup = renderToStaticMarkup(
    <LessonPlayer lesson={lessons[1]} lang="en" />,
  );
  expect(markup.indexOf("c2-player-controls")).toBeLessThan(
    markup.indexOf("c2-caption"),
  );
  expect(markup).toContain('<details class="c2-media-preferences">');
});
