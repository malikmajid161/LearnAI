// "Now you try": predict, change one thing, and hear what changed and why. Shown under every lecture.
import { useState } from "react";
import { LessonStage } from "./LessonStage";
import { guidedLessons, type Language } from "./catalog";
import { explainAt, liveLessons, predictionAnswer, sceneFor } from "./live-teacher";
import "./live-teacher.css";

export function LiveTeacher({ lesson, language }: { lesson: string; language: Language }) {
  const guided = guidedLessons.find((item) => item.id === lesson);
  const id = guided?.kind ?? lesson;
  const config = liveLessons[id];
  const [guess, setGuess] = useState<string | null>(null);
  const [value, setValue] = useState(config?.from ?? 0);
  if (!config) return null;
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const { control } = config;
  const answer = predictionAnswer(id);
  const shown = control.key === "share" ? `${Math.round(value * 100)}%` : String(value);
  const question = config.question[language];
  // The last sentence is the thing to guess; it gets the highlight.
  const cut = Math.max(question.lastIndexOf(". ", question.length - 2), question.lastIndexOf("۔ ", question.length - 2)) + 1;
  const tiles = config.tiles?.(value);
  return (
    <section className="live-teacher" dir={language === "ur" ? "rtl" : "ltr"} aria-labelledby="live-teacher-title">
      <p className="live-teacher-kicker">{t("Now you try", "اب آپ کی باری")}</p>
      <h2 id="live-teacher-title">{question.slice(0, cut)}<mark>{question.slice(cut)}</mark></h2>
      {guess === null ? (
        <>
          <p>{t("Guess first. A wrong guess is fine.", "پہلے اندازہ لگائیں۔ غلط ہو تو کوئی بات نہیں۔")}</p>
          <div className="live-teacher-choices">
            {(["more", "same", "less"] as const).map((key) => (
              <button type="button" key={key} onClick={() => { setGuess(key); setValue(config.to); }}>
                {config.choices[key][language]}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="live-teacher-verdict" role="status" data-right={guess === answer}>
            {guess === answer
              ? t("Your guess was right. Look why.", "آپ کا اندازہ صحیح تھا۔ دیکھیں کیوں۔")
              : t(`You guessed: ${config.choices[guess as typeof answer].en}. It is actually: ${config.choices[answer].en}. Let's see why.`, `آپ کا اندازہ تھا: ${config.choices[guess as typeof answer].ur}۔ اصل میں: ${config.choices[answer].ur}۔ آئیں دیکھیں کیوں۔`)}
          </p>
          <div className="live-teacher-body">
            <div className="live-teacher-board">
              {tiles ? (
                <div className="live-teacher-tiles" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${control.key === "side" ? value : 5}, minmax(0, 1fr))` }}>
                  {tiles.map((state, index) => (
                    <span key={index} data-state={state}>{state === "good" ? "✓" : state === "bad" ? "✕" : ""}</span>
                  ))}
                </div>
              ) : (
                <LessonStage state={sceneFor(id, value)} kind={id} clock={9000} duration={10000} title={guided?.scenario[language] ?? ""} language={language} speaking={false} experiment boardOnly />
              )}
            </div>
            <div className="live-teacher-side">
              <label>
                <span>{control.label[language]}</span>
                <output><bdi>{shown}</bdi></output>
                <input type="range" min={control.min} max={control.max} step={control.step} value={value} onChange={(event) => setValue(Number(event.currentTarget.value))} />
              </label>
              <div className="live-teacher-says" aria-live="polite">
                <b>{t("Teacher", "استاد")}</b>
                <p>{explainAt(id, value, language)}</p>
              </div>
              <p className="live-teacher-takeaway"><b>{t("Remember", "یاد رکھیں")}</b> {config.takeaway[language]}</p>
              <button type="button" onClick={() => { setGuess(null); setValue(config.from); }}>
                {t("Ask me again", "دوبارہ پوچھیں")}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
