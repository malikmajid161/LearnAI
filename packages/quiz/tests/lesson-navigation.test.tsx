// @vitest-environment jsdom
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { chapterLessons } from "../../../app/src/features/access/course-progress";
import { readPage } from "../../../app/src/navigation";
import { ActivityFooter } from "../../../app/src/features/narrated-learning/ActivityFooter";
import { LectureFooter } from "../../../app/src/features/narrated-learning/LectureFooter";

vi.mock("../../../app/src/InterfaceLanguage", () => ({ useInterfaceLanguage: () => ({ language: "en" }) }));
vi.mock("../../../app/src/features/guided-learning/LiveTeacher", () => ({ LiveTeacher: () => null }));

test("all 13 lessons lead to their activity, then the next lesson or chapter quiz", () => {
  vi.stubGlobal("React", React);
  try {
    expect(chapterLessons.flat()).toHaveLength(13);
    const host = document.createElement("div");
    chapterLessons.forEach((ids, chapter) => ids.forEach((lesson, i) => {
      host.innerHTML = renderToStaticMarkup(<><LectureFooter lesson={lesson}/><ActivityFooter lesson={lesson}/></>);
      const activity = "#/lesson/" + lesson + "/activity";
      const next = ids[i + 1] ? "#/lesson/" + ids[i + 1] : "#/chapter/" + (chapter + 1) + "/quiz";
      expect(host.querySelector(".lecture-footer-next")?.getAttribute("href")).toBe(activity);
      expect(host.querySelector(".activity-page-footer a:last-child")?.getAttribute("href")).toBe(next);
      for (const route of [activity, next]) expect(readPage(route)).not.toBe("home");
    }));
  } finally {
    vi.unstubAllGlobals();
  }
});
