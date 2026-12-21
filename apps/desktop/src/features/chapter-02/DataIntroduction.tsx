import { useRef, useState } from "react";
import { CourseBack } from "../../CourseBack";
import { elevenLabsNarration } from "../../elevenlabs-narration";
import { focusLessonArea } from "../../lesson-focus";
import introduction from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_00_what_is_data/learning.json";
import typesOfData from "./assets/types-of-data.webp";
import { markSection } from "./progress/store";

export { introduction as dataIntroduction };

export function DataIntroduction({ lang }: { lang: "en" | "ur" }) {
  const t = (en: string, ur: string) => (lang === "ur" ? ur : en);
  const [answer, setAnswer] = useState<boolean>();
  const lessonHeading = useRef<HTMLHeadingElement>(null);
  const question = useRef<HTMLHeadingElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const narration = elevenLabsNarration("2.0.1", lang);

  function showQuestion() {
    audio.current?.pause();
    focusLessonArea(question.current);
  }

  return (
    <>
      <CourseBack href="#/chapter/2" />
      <header className="ai-intro-heading c2-route-heading">
        <p className="eyebrow">2.0</p>
        <h1>{introduction.title[lang]}</h1>
      </header>
      <section className="c2-lesson-opening c2-illustrated">
        <div>
          <h2 ref={lessonHeading} tabIndex={-1}>
            {t("How many people came?", "کتنے لوگ آئے؟")}
          </h2>
          <p>{introduction.sections[0].text[lang]}</p>
          {narration && (
            <audio
              ref={audio}
              key={narration.url}
              src={narration.url}
              controls
              onEnded={showQuestion}
            />
          )}
          <button type="button" className="primary" onClick={showQuestion}>
            {t("Try a question", "ایک سوال آزمائیں")}
          </button>
        </div>
        <img
          src={typesOfData}
          alt={t(
            "Students recording the visitor count at a school fair",
            "طلبہ اسکول کے میلے میں آنے والوں کی گنتی لکھ رہے ہیں",
          )}
          width="1536"
          height="1024"
        />
      </section>
      <section className="c2-card c2-data-question">
        <h2 ref={question} tabIndex={-1}>
          {t(
            "Which note helps you answer “How many?”",
            "کس نوٹ سے پتا چلے گا کہ کتنے لوگ آئے؟",
          )}
        </h2>
        <div className="c2-check-options">
          <button
            type="button"
            aria-pressed={answer === false}
            onClick={() => setAnswer(false)}
          >
            {t("The poster was blue", "پوسٹر نیلا تھا")}
          </button>
          <button
            type="button"
            aria-pressed={answer === true}
            onClick={() => {
              setAnswer(true);
              markSection(introduction.id, 0);
            }}
          >
            {t("12 people came", "۱۲ لوگ آئے")}
          </button>
        </div>
        <p role="status">
          {answer === true
            ? t(
                "Yes. The recorded count answers the question.",
                "درست۔ لکھی ہوئی گنتی سے سوال کا جواب مل گیا۔",
              )
            : answer === false
              ? t(
                  "The poster note tells you its colour. Look for the count.",
                  "یہ نوٹ پوسٹر کا رنگ بتاتا ہے۔ آنے والوں کی گنتی تلاش کریں۔",
                )
              : null}
        </p>
        <div className="c2-bottom-nav">
          <button
            type="button"
            onClick={() => focusLessonArea(lessonHeading.current)}
          >
            {t("Review the example", "مثال دوبارہ دیکھیں")}
          </button>
          <a className="c2-button primary" href="#/lesson/2.1">
            {t("Next: Types of data", "اگلا سبق: ڈیٹا کی اقسام")}
          </a>
        </div>
      </section>
    </>
  );
}
