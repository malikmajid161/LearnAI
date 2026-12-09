import { BrandLogo } from "../../BrandLogo";
import { HeaderAccount } from "../access/HeaderAccount";
import { CourseBack } from "../../CourseBack";
import { ChapterSequence } from "../../ChapterSequence";
import { DataIntroduction, dataIntroduction } from "./DataIntroduction";
// Chapter two implementation. Owner: Majid.
import { useEffect, useState } from "react";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../InterfaceLanguage";
import { lessons, ui } from "./content";
import { LessonPlayer } from "./visual-learning/LessonPlayer";
import { Assessment } from "./quiz/Assessment";
import { Activity } from "./activity/Activity";
import { readProgress } from "./progress/store";
import typesOfData from "./assets/types-of-data.webp";
import labelsAndDatasets from "./assets/labels-and-datasets.webp";
import dataQuality from "./assets/data-quality-and-bias.webp";
import "./chapter.css";
import "./chapter-layout.css";

const lessonIllustrations = [typesOfData, labelsAndDatasets, dataQuality];
const lessonOpenings = [
  {
    title: {
      en: "One fair, different kinds of data",
      ur: "ایک میلہ، کئی طرح کا ڈیٹا",
    },
    description: {
      en: "A message gives you words. A photo shows what you can see. A recording lets you hear sound. A visitor count gives you a number.",
      ur: "پیغام میں الفاظ ہوتے ہیں۔ تصویر چیزوں کی شکل دکھاتی ہے۔ ریکارڈنگ سے آواز سنائی دیتی ہے۔ آنے والوں کی گنتی ایک عدد دیتی ہے۔",
    },
    imageDescription: {
      en: "School fair volunteers with a poster, recorder, photo, and visitor tally.",
      ur: "اسکول کے میلے میں طلبہ کے پاس پوسٹر، ریکارڈر، تصویر اور آنے والوں کی گنتی ہے۔",
    },
  },
  {
    title: { en: "Give each example a name", ur: "ہر مثال کو ایک نام دیں" },
    description: {
      en: "A dataset is a collection of examples. When we mark an example as a bottle or a can, that name is its label.",
      ur: "ڈیٹا سیٹ مثالوں کا مجموعہ ہے۔ جب ہم کسی مثال کو بوتل یا کین کا نام دیتے ہیں تو اس نام کو لیبل کہتے ہیں۔",
    },
    imageDescription: {
      en: "Students sort bottles and cans alongside a sheet showing their labels.",
      ur: "طلبہ بوتلیں اور کین الگ کر رہے ہیں۔ ساتھ ایک شیٹ پر ان کے لیبل ہیں۔",
    },
  },
  {
    title: {
      en: "Which examples are missing?",
      ur: "کون سی مثالیں موجود نہیں؟",
    },
    description: {
      en: "If we look only at leaves from sunny places, we may miss what happens in the shade. Compare both groups before drawing a conclusion.",
      ur: "اگر ہم صرف دھوپ والے پتوں کو دیکھیں تو سایے والے پتے رہ جائیں گے۔ نتیجہ نکالنے سے پہلے دونوں گروپوں کا موازنہ کریں۔",
    },
    imageDescription: {
      en: "A student and teacher compare green leaves and spotted leaves in a school garden.",
      ur: "ایک طالب علم اور استاد اسکول کے باغ میں سبز اور دھبے دار پتوں کا موازنہ کر رہے ہیں۔",
    },
  },
];
/** Chapter Two at this module boundary. */
export function ChapterTwo() {
  const { language: lang } = useInterfaceLanguage(),
    [hash, setHash] = useState(window.location.hash),
    [progress, setProgress] = useState(readProgress);
  useEffect(() => {
    const change = () => {
      setHash(window.location.hash);
      setProgress(readProgress());
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    const update = () => setProgress(readProgress());
    window.addEventListener("hashchange", change);
    window.addEventListener("learnai:chapter2-progress", update);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("learnai:chapter2-progress", update);
    };
  }, []);
  const match = hash.match(/lesson\/2\.([123])/),
    index = match ? Number(match[1]) - 1 : -1,
    lesson = lessons[index],
    mode = hash.endsWith("/activity")
      ? "activity"
      : hash.endsWith("/quiz")
        ? "quiz"
        : "learning",
    scope = lesson?.id ?? "chapter",
    introductory = hash === "#/lesson/2.0",
    overview = !introductory && !lesson && mode !== "quiz";
  return (
    <div
      className={`app-shell c2-shell ${overview ? "chapter-overview c2-overview" : "ai-introduction c2-lesson-shell"}`}
      dir={lang === "ur" ? "rtl" : "ltr"}
    >
      <header className="topbar">
        <a className="brand" href="#/home">
          <BrandLogo />
        </a>
        <nav aria-label={lang === "ur" ? "صفحے کی ترتیب" : "Breadcrumbs"}>
          <a href="#/home">{ui("home", lang)}</a>
          <span>/</span>
          <a href="#/chapter/2">{ui("chapter", lang)}</a>
          {(introductory || lesson) && (
            <>
              <span>/</span>
              <span>{introductory ? dataIntroduction.id : lesson?.id}</span>
            </>
          )}
        </nav>
        <InterfaceLanguageSwitch />
        <HeaderAccount />
      </header>
      <main className={overview ? "c2-main course-main" : "c2-main"}>
        {introductory ? (
          <DataIntroduction lang={lang} />
        ) : overview ? (
          <ChapterSequence
            chapter={2}
            language={lang}
            title={ui("title", lang)}
            description={ui("overview", lang)}
            banner={<img src={typesOfData} alt="" width="1536" height="1024" />}
            lessons={[dataIntroduction, ...lessons].map((entry, i) => ({
              id: entry.id,
              title: entry.title[lang],
              description: entry.scenario[lang],
              art: (
                <img
                  src={lessonIllustrations[Math.max(0, i - 1)]}
                  alt=""
                  width="1536"
                  height="1024"
                  loading="lazy"
                />
              ),
              progress: `${progress.sections[entry.id]?.length ?? 0}/${entry.sections.length} · ${lang === "ur" ? "حصے مکمل" : "sections completed"}`,
            }))}
            activity={{
              title:
                lang === "ur" ? "مناسب ڈیٹا چنیں" : "Choose the right data",
              description:
                lang === "ur"
                  ? "اسکول کے میلے میں طے کریں کہ ہر سوال کا جواب کون سی معلومات دیتی ہیں۔"
                  : "Decide which evidence answers each question at the school fair.",
              href: "#/lesson/2.1/activity",
              art: (
                <img
                  src={typesOfData}
                  alt=""
                  width="1536"
                  height="1024"
                  loading="lazy"
                />
              ),
            }}
            quiz={{
              title:
                lang === "ur"
                  ? "اپنی سمجھ آزمائیں"
                  : "Check your understanding",
              description:
                lang === "ur"
                  ? "ڈیٹا کی اقسام، لیبل اور معیار پر ۲۴ سوال اور سرگرمیاں۔"
                  : "24 tasks on data types, labels, and data quality.",
              href: "#/chapter/2/quiz",
              art: (
                <img
                  src={dataQuality}
                  alt=""
                  width="1536"
                  height="1024"
                  loading="lazy"
                />
              ),
              result: progress.attempts
                .filter((attempt) => attempt.scope === "chapter")
                .slice(-1)
                .map((attempt) => (
                  <p key={attempt.id}>
                    {ui("latest", lang)}: {attempt.points}/{attempt.available} ·{" "}
                    {Math.round(attempt.raw * 100)}% · {ui("awarded", lang)}{" "}
                    {Math.round(attempt.awarded * 100)}%
                  </p>
                )),
            }}
          />
        ) : (
          <>
            <CourseBack
              href={
                lesson && mode !== "learning"
                  ? `#/lesson/${lesson.id}`
                  : "#/chapter/2"
              }
            />
            <header className="ai-intro-heading c2-route-heading">
              <span className="eyebrow">
                {lesson?.id ?? ui("chapter", lang)}
              </span>
              <h1>{lesson?.title[lang] ?? ui("assessment", lang)}</h1>
              {lesson && <p>{lesson.scenario[lang]}</p>}
              {lesson && (
                <nav
                  className="chapter-module-tabs c2-module-tabs"
                  aria-label={lang === "ur" ? "سبق کے حصے" : "Lesson areas"}
                >
                  {(["learning", "activity", "quiz"] as const).map((m) => (
                    <a
                      key={m}
                      aria-current={mode === m ? "page" : undefined}
                      href={`#/lesson/${lesson.id}${m === "learning" ? "" : "/" + m}`}
                    >
                      {ui(m, lang)}
                    </a>
                  ))}
                </nav>
              )}
            </header>
            {mode === "quiz" ? (
              <Assessment
                key={scope}
                scope={scope}
                lang={lang}
                onBack={() => {
                  window.location.hash = lesson
                    ? `#/lesson/${lesson.id}`
                    : "#/chapter/2";
                }}
              />
            ) : lesson && mode === "activity" ? (
              <Activity key={lesson.id} lesson={index + 1} lang={lang} />
            ) : (
              lesson && (
                <>
                  <ChapterTwoOpening
                    key={lesson.id}
                    index={index}
                    lang={lang}
                  />
                  <div className="c2-bottom-nav">
                    <a
                      className="c2-button"
                      href={`#/lesson/${lesson.id}/activity`}
                    >
                      {ui("activity", lang)} →
                    </a>
                    <a
                      className="c2-button"
                      href={`#/lesson/${lesson.id}/quiz`}
                    >
                      {ui("practice", lang)} →
                    </a>
                    <a
                      className="c2-button primary"
                      href={
                        index + 1 < lessons.length
                          ? `#/lesson/${lessons[index + 1].id}`
                          : "#/chapter/2/quiz"
                      }
                    >
                      {ui("next", lang)} →
                    </a>
                  </div>
                </>
              )
            )}
          </>
        )}
        <p className="c2-save-note">{ui("saved", lang)}</p>
      </main>
    </div>
  );
}

function ChapterTwoOpening({
  index,
  lang,
}: {
  index: number;
  lang: "en" | "ur";
}) {
  const [started, setStarted] = useState(false);
  if (started)
    return <LessonPlayer lesson={lessons[index]} lang={lang} autoPlay />;
  const opening = lessonOpenings[index];
  return (
    <section className="c2-lesson-opening c2-illustrated">
      <div>
        <h2>{opening.title[lang]}</h2>
        <p>{opening.description[lang]}</p>
        <button
          type="button"
          className="primary"
          onClick={() => setStarted(true)}
        >
          {lang === "ur" ? "سبق شروع کریں" : "Start the lesson"}
        </button>
      </div>
      <img
        src={lessonIllustrations[index]}
        alt={opening.imageDescription[lang]}
        width="1536"
        height="1024"
      />
    </section>
  );
}
