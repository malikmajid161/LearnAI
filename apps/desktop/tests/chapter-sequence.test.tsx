// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test } from "vitest";
import { ChapterTwo } from "../src/features/chapter-02/ChapterTwo";
import { GuidedCourse } from "../src/features/guided-learning/GuidedCourse";

afterEach(() => window.history.replaceState(null, "", "#/home"));

test.each([2, 3, 4])(
  "Chapter %i lists lessons before activity and quiz",
  (chapter) => {
    window.history.replaceState(null, "", `#/chapter/${chapter}`);
    const markup = renderToStaticMarkup(
      chapter === 2 ? <ChapterTwo /> : <GuidedCourse />,
    );
    const page = new DOMParser().parseFromString(markup, "text/html");
    const overview = page.querySelector(".chapter-sequence");
    expect(overview).not.toBeNull();
    expect(
      Array.from(overview!.children)
        .filter((element) =>
          element.matches("section, .chapter-lessons, .chapter-navigation"),
        )
        .map((element) => element.classList[0]),
    ).toEqual([
      "chapter-intro",
      "chapter-navigation",
      "chapter-lessons",
      "chapter-quiz-card",
      "chapter-quiz-card",
    ]);
    expect(
      overview!.querySelector(".chapter-activity-card a")?.getAttribute("href"),
    ).toMatch(/^#\/lesson\/[234]\.1\/(activity|practice)$/);
    expect(
      overview!
        .querySelector(".chapter-quiz-card:last-child a")
        ?.getAttribute("href"),
    ).toBe(`#/chapter/${chapter}/quiz`);
    expect(
      overview!.querySelectorAll(
        ".chapter-quiz-card > .sequence-panel-copy + figure.sequence-practice-art",
      ),
    ).toHaveLength(2);
  },
);

test("Lesson 2.1 defines data before showing the narrated lesson", () => {
  window.history.replaceState(null, "", "#/lesson/2.1");
  const page = new DOMParser().parseFromString(
    renderToStaticMarkup(<ChapterTwo />),
    "text/html",
  );
  const opening = page.querySelector(".c2-lesson-opening");
  expect(opening?.querySelector("h2")?.textContent).toBe("What is data?");
  expect(opening?.querySelector("p")?.textContent).toContain(
    "Data is information we record",
  );
  expect(opening?.querySelector("button")?.textContent).toBe(
    "Start the lesson",
  );
  expect(page.querySelector(".c2-player")).toBeNull();
});
