import type { Ref } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
export function LectureHeading({
  lesson,
  title,
  description,
  phase,
  headingRef,
}: {
  lesson: string;
  title: string;
  description: string;
  phase?: "activity" | "quiz";
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const { language } = useInterfaceLanguage();
  return (
    <header className="lecture-heading">
      <p>
        {language === "ur" ? "سبق" : "LESSON"} <bdi>{lesson}</bdi>
        {phase && (
          <>
            {" "}
            ·{" "}
            {phase === "activity"
              ? language === "ur"
                ? "سرگرمی"
                : "ACTIVITY"
              : language === "ur"
                ? (lesson.includes(".") ? "مشق کی جانچ" : "کوئز")
                : (lesson.includes(".") ? "PRACTICE CHECK" : "QUIZ")}
          </>
        )}
      </p>
      <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
        {title}
      </h1>
      <p>{description}</p>
    </header>
  );
}
