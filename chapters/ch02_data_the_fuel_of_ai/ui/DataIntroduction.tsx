import { LectureHeading } from "../../../app/src/features/narrated-learning/LectureHeading";
import { LectureFooter } from "../../../app/src/features/narrated-learning/LectureFooter";
import { useRef, useState, type CSSProperties } from "react";
import { CourseBack } from "../../../app/src/CourseBack";
import introduction from "../lesson02_00_what_is_data/learning.json";
import { ConceptArt } from "../../../app/src/ConceptArt";
import { markSection } from "./progress/store";
import { DataWalkthrough } from "./visual-learning/DataWalkthrough";
import "./data-introduction.css";
import { StoryTheatre } from "../../../app/src/features/story-theatre/StoryTheatre";
import { theatreLessons } from "../../../app/src/features/story-theatre/registry";

export { introduction as dataIntroduction };

const practiceCounts = [4, 8, 12];
const testCount = 10;
const chartMaximum = Math.max(...practiceCounts, testCount);

export function DataIntroduction({ lang }: { lang: "en" | "ur" }) {
  const t = (en: string, ur: string) => (lang === "ur" ? ur : en);
  return (
    <div className="c2-updated-introduction">
      <LectureHeading
        lesson="2.0"
        title={introduction.title[lang]}
        description={t(
          "Watch an observation become a record, then follow a model's guess.",
          "مشاہدے کو ریکارڈ بنتے دیکھیں، پھر ماڈل کا اندازہ سمجھیں۔",
        )}
      />
      <StoryTheatre
        key="2.0"
        prefix={theatreLessons["2.0"].prefix}
        chapters={theatreLessons["2.0"].chapters}
        lines={theatreLessons["2.0"].lines}
        onComplete={() => markSection("2.0", 0)}
      />
      <LectureFooter lesson="2.0" />
    </div>
  );
}

export function DataIntroductionActivity({ lang }: { lang: "en" | "ur" }) {
  const t = (en: string, ur: string) => (lang === "ur" ? ur : en);
  const numberFormat = new Intl.NumberFormat(lang);
  const number = (value: number) => numberFormat.format(value);
  const [observations, setObservations] = useState<number[]>([]);
  const [observedCount, setObservedCount] = useState<number | null>(null);
  const [testRevealed, setTestRevealed] = useState(false);
  const [answer, setAnswer] = useState<"prediction" | "observed">();
  const walkthroughAudio = useRef<HTMLAudioElement>(null);
  const activityHeading = useRef<HTMLHeadingElement>(null);

  const round = observations.length;
  const isTestRound = round === practiceCounts.length;
  const total = observations.reduce((sum, count) => sum + count, 0);
  const prediction = round > 0 ? total / round : null;
  const visitorCount = testRevealed ? testCount : observedCount;
  const roundName = (index: number) =>
    t(`Round ${number(index + 1)}`, `راؤنڈ ${number(index + 1)}`);
  const visitorLabel = (count: number) =>
    t(`${number(count)} visitors`, `${number(count)} آنے والے`);

  function advanceRound() {
    walkthroughAudio.current?.pause();
    if (isTestRound) {
      setTestRevealed(true);
    } else if (observedCount === null) {
      setObservedCount(practiceCounts[round]);
    } else {
      setObservations([...observations, observedCount]);
      setObservedCount(null);
    }
  }

  function reset() {
    setObservations([]);
    setObservedCount(null);
    setTestRevealed(false);
    setAnswer(undefined);
  }

  return (
    <div className="c2-data-lab">
      <CourseBack href="#/chapter/2" />
      <LectureHeading
        lesson="2.0"
        phase="activity"
        title={introduction.title[lang]}
        description={t(
          "Count the visitors, record the evidence and check the next prediction.",
          "آنے والے گنیں، مشاہدے درج کریں اور اگلا اندازہ جانچیں۔",
        )}
      />

      <DataWalkthrough
        lang={lang}
        audio={walkthroughAudio}
        activity={activityHeading}
      />
      <div className="c2-data-workspace">
        <section className="c2-data-panel" aria-labelledby="c2-data-gate">
          <div className="c2-data-panel-heading">
            <h2 id="c2-data-gate" ref={activityHeading} tabIndex={-1}>
              {t("Watch the gate", "دروازے پر نظر رکھیں")}
            </h2>
            <span className="c2-data-round">
              {isTestRound
                ? t("Test round", "آزمائشی راؤنڈ")
                : roundName(round)}
            </span>
          </div>
          <div className="c2-data-scene">
            <ConceptArt kind="gate" open={visitorCount !== null} />
            <div className="c2-data-arrivals">
              <div role="status" className="c2-data-count">
                {visitorCount === null
                  ? t("Gate is closed", "دروازہ بند ہے")
                  : visitorLabel(visitorCount)}
              </div>
              <div className="c2-data-people" aria-hidden="true">
                {Array.from({ length: chartMaximum }, (_, index) => (
                  <span
                    key={index}
                    className="c2-data-person"
                    data-arrived={index < (visitorCount ?? 0)}
                  />
                ))}
              </div>
            </div>
          </div>
          <p className="c2-data-gate-prompt">
            {testRevealed
              ? t(
                  "Compare this count with the model’s guess.",
                  "اس گنتی کا ماڈل کے اندازے سے موازنہ کریں۔",
                )
              : isTestRound
                ? t(
                    "Look at the model’s guess, then open the gate to check it.",
                    "ماڈل کا اندازہ دیکھیں، پھر اسے پرکھنے کے لیے دروازہ کھولیں۔",
                  )
                : observedCount === null
                  ? t(
                      "Open the gate to see how many visitors arrive.",
                      "دروازہ کھول کر دیکھیں کتنے لوگ آتے ہیں۔",
                    )
                  : t(
                      "Each figure is one visitor. Record the count to give the model data.",
                      "ہر شکل ایک آنے والے کو دکھاتی ہے۔ ماڈل کو ڈیٹا دینے کے لیے گنتی درج کریں۔",
                    )}
          </p>
          <button
            type="button"
            className={testRevealed ? undefined : "primary"}
            onClick={testRevealed ? reset : advanceRound}
          >
            {testRevealed
              ? t("Try again", "دوبارہ آزمائیں")
              : isTestRound
                ? t("Reveal the actual count", "اصل گنتی دیکھیں")
                : observedCount === null
                  ? t("Open the gate", "دروازہ کھولیں")
                  : t(
                      `Record ${number(observedCount)} visitors`,
                      `${number(observedCount)} آنے والے درج کریں`,
                    )}
          </button>
        </section>

        <section className="c2-data-panel" aria-labelledby="c2-data-model">
          <div className="c2-data-panel-heading">
            <h2 id="c2-data-model">
              {t("AI visitor forecast", "اے آئی کا اندازہ")}
            </h2>
          </div>
          <div className="c2-data-forecast" role="status">
            <div>
              <p>{t("Predicted visitors", "آنے والوں کا اندازہ")}</p>
              <strong>
                {prediction === null
                  ? t("No guess yet", "ابھی کوئی اندازہ نہیں")
                  : visitorLabel(prediction)}
              </strong>
            </div>
            {testRevealed && prediction !== null && (
              <div>
                <p>{t("Actual visitors", "آنے والوں کی اصل تعداد")}</p>
                <strong>{visitorLabel(testCount)}</strong>
              </div>
            )}
          </div>

          <h3>{t("Your recorded counts", "آپ کی درج کی ہوئی گنتی")}</h3>
          <ul className="c2-data-chart">
            {practiceCounts.map((_, index) => {
              const count = observations[index];
              return (
                <li key={index}>
                  <span>{roundName(index)}</span>
                  <span className="c2-data-track" aria-hidden="true">
                    <span
                      style={
                        {
                          "--fill": `${((count ?? 0) / chartMaximum) * 100}%`,
                        } as CSSProperties
                      }
                    />
                  </span>
                  <strong>
                    {count === undefined
                      ? t("Pending", "باقی ہے")
                      : number(count)}
                  </strong>
                </li>
              );
            })}
          </ul>
          <p className="c2-data-model-note">
            {prediction === null
              ? t(
                  "Record a count to give the model its first example.",
                  "ماڈل کو پہلی مثال دینے کے لیے گنتی درج کریں۔",
                )
              : t(
                  "The model uses the average of the counts you recorded.",
                  "ماڈل آپ کی درج کی ہوئی گنتیوں کا اوسط استعمال کرتا ہے۔",
                )}
          </p>
          {prediction !== null && (
            <details className="c2-data-details">
              <summary>
                {t("How did it guess?", "اس نے اندازہ کیسے لگایا؟")}
              </summary>
              <p>
                <bdi dir="ltr">
                  ({observations.map(number).join(" + ")}) ÷ {number(round)} ={" "}
                  {number(prediction)}
                </bdi>
              </p>
            </details>
          )}
        </section>
      </div>

      <section className="c2-data-takeaway" aria-labelledby="c2-data-key-idea">
        <h2 id="c2-data-key-idea">
          {t("From observation to data", "مشاہدے سے ڈیٹا تک")}
        </h2>
        <p>
          {t(
            "Watching visitors arrive is an observation. Writing down how many came gives the model data it can use.",
            "لوگوں کو آتے دیکھنا مشاہدہ ہے۔ ان کی تعداد درج کرنے سے ماڈل کو قابلِ استعمال ڈیٹا ملتا ہے۔",
          )}
        </p>
        {testRevealed && prediction !== null && (
          <div className="c2-data-check">
            <h3 id="c2-data-check-question">
              {t(
                "Which number did you observe in the test round?",
                "آزمائشی راؤنڈ میں آپ نے کتنے لوگ دیکھے؟",
              )}
            </h3>
            <div
              className="c2-data-answers"
              role="group"
              aria-labelledby="c2-data-check-question"
            >
              <button
                type="button"
                aria-pressed={answer === "prediction"}
                onClick={() => setAnswer("prediction")}
              >
                {visitorLabel(prediction)}
              </button>
              <button
                type="button"
                aria-pressed={answer === "observed"}
                onClick={() => {
                  setAnswer("observed");
                  markSection(introduction.id, 0);
                }}
              >
                {visitorLabel(testCount)}
              </button>
            </div>
            <p role="status">
              {answer === "observed"
                ? t(
                    "Correct. You counted the actual visitors after opening the gate.",
                    "درست۔ دروازہ کھولنے کے بعد آپ نے آنے والوں کی اصل گنتی دیکھی۔",
                  )
                : answer === "prediction"
                  ? t(
                      "That was the model’s guess. Look at the actual count from the gate.",
                      "یہ ماڈل کا اندازہ تھا۔ دروازے پر اصل گنتی دیکھیں۔",
                    )
                  : null}
            </p>
          </div>
        )}
      </section>
      <div className="c2-bottom-nav c2-data-navigation">
        <a className="c2-button primary" href="#/lesson/2.1">
          {t("Next: Types of data", "اگلا سبق: ڈیٹا کی اقسام")}
        </a>
      </div>
    </div>
  );
}
