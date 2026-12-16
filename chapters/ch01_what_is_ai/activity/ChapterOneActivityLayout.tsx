import type { ReactNode } from "react";
import { CourseHeader } from "../../../app/src/CourseInterface";
import { CourseBack } from "../../../app/src/CourseBack";
import { useInterfaceLanguage } from "../../../app/src/InterfaceLanguage";
import { pageHash } from "../../../app/src/navigation";
import { ChapterNavigation } from "../ui/ChapterNavigation";
import "./chapter-one-activity.css";
import { LectureHeading } from "../../../app/src/features/narrated-learning/LectureHeading";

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
        <LectureHeading lesson={lesson} title={title} description={instruction} phase="activity" />
        {children}
      </main>
    </div>
  );
}
