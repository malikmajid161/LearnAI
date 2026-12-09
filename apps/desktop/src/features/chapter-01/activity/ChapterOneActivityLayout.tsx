import type { ReactNode } from "react";
import { ChapterNavigation } from "../ChapterNavigation";
import { BrandLogo } from "../../../BrandLogo";
import { HeaderAccount } from "../../access/HeaderAccount";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../../InterfaceLanguage";
import { pageHash } from "../../../navigation";
import "./chapter-one-activity.css";

export function ChapterOneActivityLayout({
  lesson,
  title,
  instruction,
  children,
}: {
  lesson: "1.1" | "1.2";
  title: string;
  instruction: string;
  children: ReactNode;
}) {
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  const lessonHash = pageHash(lesson === "1.1" ? "lesson" : "lesson-two");

  return (
    <div
      className="app-shell lesson-shell ai-introduction l12 l12-matched"
      dir={ur ? "rtl" : "ltr"}
    >
      <header className="activity-course-header">
        <a className="brand" href={pageHash("home")}>
          <BrandLogo />
        </a>
        <nav aria-label={ur ? "صفحے کی ترتیب" : "Course navigation"}>
          <a href={pageHash("home")}>{ur ? "مرکزی صفحہ" : "Home"}</a>
          <a href={pageHash("chapter")}>{ur ? "باب ۱" : "Chapter 1"}</a>
          <span aria-current="page">
            {ur ? "سبق" : "Lesson"} {lesson}
          </span>
        </nav>
        <InterfaceLanguageSwitch />
        <HeaderAccount />
      </header>
      {lesson === "1.2" && (
        <ChapterNavigation
          active="activity"
          lesson={lesson}
          lang={language}
          showCrumbs={false}
        />
      )}
      <main className="chapter-one-activity-content">
        <header className="ai-intro-heading">
          <p className="eyebrow">
            {ur ? `سبق ${lesson} · سرگرمی` : `Lesson ${lesson} · Activity`}
          </p>
          <h1>{title}</h1>
          <p>{instruction}</p>
        </header>
        {children}
        <footer>
          <a href={lessonHash}>
            {ur ? `سبق ${lesson} پر واپس جائیں` : `Back to Lesson ${lesson}`}
          </a>
        </footer>
      </main>
    </div>
  );
}
