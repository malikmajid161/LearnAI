import { expect, test } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CourseHome } from "../src/CourseHome";
import { readPage } from "../src/navigation";

test("a fresh launch opens Home; only existing chapter and lesson routes resolve", () => {
  expect(readPage("")).toBe("home");
  expect(readPage("#/home")).toBe("home");
  expect(readPage("#/chapter/1")).toBe("chapter");
  expect(readPage("#/lesson/1.1")).toBe("lesson");
  expect(readPage("#/lesson/1.2")).toBe("lesson-two");
  expect(readPage("#/chapter/2")).toBe("chapter-two");
  expect(readPage("#/lesson/2.3/activity")).toBe("chapter-two");
  expect(readPage("#/lesson/2.4")).toBe("home");
  const home = renderToStaticMarkup(
    createElement(CourseHome, { page: "home", navigate: () => {} }),
  );
  expect(home).toContain("Explore Chapter 1");
  expect(home).not.toContain("Start the lesson");
  expect(home.match(/class="chapter-card/g)).toHaveLength(10);
  expect(home.match(/Coming soon/g)).toHaveLength(8);
  const chapter = renderToStaticMarkup(
    createElement(CourseHome, { page: "chapter", navigate: () => {} }),
  );
  expect(chapter).toContain("Open lesson");
  expect(chapter).toContain("AI vs Ordinary Software");
  expect(chapter).not.toContain("Start the lesson");
});
