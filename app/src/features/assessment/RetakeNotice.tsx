// Tells a student what to do before the next chapter-quiz attempt.
import { useEffect, useState, type ReactNode } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { chapterRetake } from "./retake";
import "./retake.css";

export function RetakeNotice({ chapter }: { chapter: number }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const state = chapterRetake(chapter);
  if (!state.blocked) return null;
  const left = state.needed - state.done;
  return (
    <section className="retake-notice" role="status" dir={language === "ur" ? "rtl" : "ltr"} aria-labelledby="retake-title">
      <h2 id="retake-title">{t("Practise first, then try again", "پہلے مشق کریں، پھر دوبارہ کوشش کریں")}</h2>
      <p>
        {t(
          left === 1
            ? "Pass 1 lesson quiz and this chapter quiz will open again, with different questions."
            : `Pass ${left} lesson quizzes and this chapter quiz will open again, with different questions.`,
          left === 1
            ? "ایک سبق کا کوئز پاس کریں، باب کا کوئز نئے سوالات کے ساتھ دوبارہ کھل جائے گا۔"
            : `${left} اسباق کے کوئز پاس کریں، باب کا کوئز نئے سوالات کے ساتھ دوبارہ کھل جائے گا۔`,
        )}
      </p>
      <p>{t(`Done: ${state.done} of ${state.needed}`, `مکمل: ${state.needed} میں سے ${state.done}`)}</p>
      <ul>
        {state.suggested.map((lesson, i) => (
          <li key={lesson}>
            <span>
              {t("Lesson", "سبق")} <bdi>{lesson}</bdi>
              {i === 0 && <em>{t("Start here", "یہاں سے شروع کریں")}</em>}
            </span>
            <a href={`#/lesson/${lesson}`}>{t("Watch lesson", "سبق دیکھیں")}</a>
            <a href={`#/lesson/${lesson}/quiz`}>{t("Take lesson quiz", "سبق کا کوئز دیں")}</a>
          </li>
        ))}
      </ul>
      {state.needsTeacher && (
        <p className="retake-teacher">
          {t("This chapter is being tricky. That is okay. Ask your teacher to go through it with you.", "یہ باب ذرا مشکل لگ رہا ہے۔ کوئی بات نہیں۔ اپنے استاد سے کہیں کہ آپ کے ساتھ اسے سمجھیں۔")}
        </p>
      )}
    </section>
  );
}

/** Shows the guidance in place of a chapter quiz that is not open yet. Decided on entry, so a result screen is never replaced. */
export function RetakeGate({ children }: { children: ReactNode }) {
  const read = () => {
    const chapter = Number(window.location.hash.match(/^#\/chapter\/([1-4])\/quiz$/)?.[1] ?? 0);
    return chapter && chapterRetake(chapter).blocked ? chapter : 0;
  };
  const [chapter, setChapter] = useState(read);
  useEffect(() => {
    const update = () => setChapter(read());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  if (!chapter) return <>{children}</>;
  return (
    <div className="retake-page">
      <h1>{`Chapter ${chapter} quiz / باب ${chapter} کا کوئز`}</h1>
      <RetakeNotice chapter={chapter} />
      <p><a href={`#/chapter/${chapter}`}>Back to chapter / باب پر واپس</a></p>
    </div>
  );
}
