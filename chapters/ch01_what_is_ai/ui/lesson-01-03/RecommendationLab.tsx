import { useState } from "react";
import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import { recommend, topics, videos, type Topic } from "./recommendation";
import { TopicArt } from "./EverydayArt";

export function RecommendationLab({
  goal,
  onTrial,
}: {
  goal?: Topic;
  onTrial: (signature: string, correct: boolean) => void;
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [history, setHistory] = useState<string[]>([]);
  const [guess, setGuess] = useState<Topic>();
  const [shown, setShown] = useState(false);
  const result = recommend(history);
  const change = (next: string[]) => {
    setHistory(next);
    setGuess(undefined);
    setShown(false);
    onTrial("", false);
  };
  const correct =
    Boolean(result?.best.some((item) => item.topic === guess)) &&
    (!goal || (guess === goal && result?.best.length === 1));

  return (
    <div className="everyday-lab">
      <div className="everyday-lab-controls">
        <div className="everyday-step-label">
          01 · {t("Give the app some examples", "ایپ کو کچھ مثالیں دیں")}
        </div>
        <h3>{t("What did Sana watch?", "ثنا نے کیا دیکھا؟")}</h3>
        <p>
          {t(
            "Add up to 6 pretend views. Repeating a topic gives the app more evidence of that interest.",
            "۶ تک فرضی ویوز شامل کریں۔ ایک موضوع بار بار دیکھنا ایپ کو اس دلچسپی کی زیادہ مثالیں دیتا ہے۔",
          )}
        </p>
        <div className="everyday-video-picker">
          {videos.map((video) => (
            <button
              key={video.id}
              type="button"
              disabled={history.length >= 6}
              onClick={() => change([...history, video.id])}
            >
              <TopicArt kind={video.topic} />
              <span>{video.title[language]}</span>
              <b aria-label={t("Views", "ویوز")}>
                {history.filter((id) => id === video.id).length}
              </b>
              <span aria-hidden="true">＋</span>
            </button>
          ))}
        </div>
        <div className="everyday-inline">
          <span>
            {history.length} / 6 {t("views added", "ویوز شامل")}
          </span>
          <button
            type="button"
            disabled={!history.length}
            onClick={() => change([])}
          >
            {t("Clear views", "ویوز صاف کریں")}
          </button>
          <button
            type="button"
            disabled={!history.length}
            onClick={() => change(history.slice(0, -1))}
          >
            {t("Undo last", "آخری واپس لیں")}
          </button>
        </div>
        <fieldset>
          <legend>
            02 ·{" "}
            {t(
              "Predict the top suggestion",
              "سب سے اوپر کی تجویز کا اندازہ لگائیں",
            )}
          </legend>
          <div className="everyday-choices">
            {topics.map((topic) => (
              <label key={topic.id}>
                <input
                  type="radio"
                  name={`recommendation-${goal ?? "learn"}`}
                  value={topic.id}
                  checked={guess === topic.id}
                  onChange={() => {
                    setGuess(topic.id);
                    setShown(false);
                    onTrial("", false);
                  }}
                />
                {topic.name[language]}
              </label>
            ))}
          </div>
        </fieldset>
        <button
          className="everyday-primary"
          type="button"
          disabled={!result || !guess}
          onClick={() => {
            setShown(true);
            if (result)
              onTrial(
                topics.map((topic) => result.counts[topic.id]).join(","),
                correct,
              );
          }}
        >
          {t("Show the suggestion", "تجویز دکھائیں")}
        </button>
        {!history.length && (
          <p>
            {t(
              "Start by adding a view. The model has no history yet.",
              "پہلے ایک ویو شامل کریں۔ ابھی ماڈل کے پاس پچھلی پسند نہیں ہے۔",
            )}
          </p>
        )}
      </div>
      <div
        className="everyday-phone"
        aria-label={t("Sana's recommendation screen", "ثنا کی تجاویز کی سکرین")}
      >
        <div className="everyday-phone-camera" aria-hidden="true" />
        <div className="everyday-phone-header">
          <span>{t("For Sana", "ثنا کے لیے")}</span>
          <span aria-hidden="true">✦</span>
        </div>
        {shown && result ? (
          <div className="everyday-phone-content" role="status">
            <span className="everyday-step-label">
              03 · {t("Calculated suggestion", "حساب سے نکلی تجویز")}
            </span>
            {result.best.map((item) => (
              <article className="everyday-result-card" key={item.id}>
                <TopicArt kind={item.topic} />
                <h4>{item.title[language]}</h4>
              </article>
            ))}
            <p>
              {correct
                ? t("Your prediction matches.", "آپ کا اندازہ ملتا ہے۔")
                : t(
                    "Look at the views and compare. You can change them and try again.",
                    "ویوز دیکھ کر موازنہ کریں۔ آپ انہیں بدل کر دوبارہ آزما سکتے ہیں۔",
                  )}
            </p>
            {result.best.length > 1 && (
              <p>
                {t(
                  "A tie: the top topics have the same number of views.",
                  "برابری: سب سے اوپر کے موضوعات کے ویوز برابر ہیں۔",
                )}
              </p>
            )}
            <h4>{t("Why this suggestion?", "یہ تجویز کیوں؟")}</h4>
            <div className="everyday-score-bars">
              {topics.map((topic) => (
                <div key={topic.id}>
                  <span>{topic.name[language]}</span>
                  <meter
                    min={0}
                    max={result.total}
                    value={result.counts[topic.id]}
                    aria-label={topic.name[language]}
                  />
                  <b>
                    {result.counts[topic.id]}/{result.total}
                  </b>
                </div>
              ))}
            </div>
            <p>
              {t(
                "We count topics in the example views. The most common topic gets the top suggestion. These bars show views, not a promise that Sana will like it.",
                "ہم فرضی ویوز کے موضوعات گنتے ہیں۔ سب سے زیادہ دیکھا ہوا موضوع اوپر کی تجویز بنتا ہے۔ یہ پٹیاں ویوز دکھاتی ہیں، ثنا کی پسند کی ضمانت نہیں۔",
              )}
            </p>
          </div>
        ) : (
          <div className="everyday-phone-empty">
            <TopicArt kind="spark" />
            <h4>{t("What will appear here?", "یہاں کیا نظر آئے گا؟")}</h4>
            <p>
              {t(
                "Add examples, make a prediction, then reveal the result.",
                "مثالیں دیں، اندازہ لگائیں، پھر نتیجہ دیکھیں۔",
              )}
            </p>
          </div>
        )}
        <div className="everyday-phone-home" aria-hidden="true" />
      </div>
      <p className="everyday-lab-note">
        {t(
          "A tiny recommendation model for learning. Real apps use many more signals. This demo uses only the pretend views you add here.",
          "سیکھنے کے لیے ایک چھوٹا تجویز دینے والا ماڈل۔ اصل ایپس بہت زیادہ معلومات استعمال کرتی ہیں۔ یہ ڈیمو صرف آپ کے شامل کیے ہوئے فرضی ویوز لیتا ہے۔",
        )}
      </p>
    </div>
  );
}
