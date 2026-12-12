import type { ReactNode } from "react";
import { CourseHeader } from "../../../app/src/CourseInterface";
import { CourseBack } from "../../../app/src/CourseBack";
import { useInterfaceLanguage } from "../../../app/src/InterfaceLanguage";
import { pageHash } from "../../../app/src/navigation";
import { ChapterNavigation } from "../ui/ChapterNavigation";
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
  const lessonHash = pageHash(lesson === "1.1" ? "chapter" : "lesson-two");

  return (
    <div
      className="app-shell lesson-shell ai-introduction l12 l12-matched"
      dir={ur ? "rtl" : "ltr"}
    >
      <CourseHeader chapter={1} lesson={lesson} />
      {lesson === "1.2" && (
        <ChapterNavigation
          active="activity"
          lesson={lesson}
          lang={language}
          showCrumbs={false}
        />
      )}
      <main className="chapter-one-activity-content">
        <CourseBack href={lessonHash} />
        <header className="ai-intro-heading">
          <p className="eyebrow">
            {ur ? `سبق ${lesson} · سرگرمی` : `Lesson ${lesson} · Activity`}
          </p>
          <h1>{title}</h1>
          <p>{instruction}</p>
        </header>
        {children}
      </main>
    </div>
  );
}
