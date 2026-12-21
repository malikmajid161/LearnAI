import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import {
  StoryPlayer,
  type VoiceClip,
  type StoryBeat,
} from "../../../../app/src/features/narrated-learning/StoryPlayer";
import story from "../../lesson02_00_what_is_data/story.json";
import { attendanceTotal } from "../data/models";
import { markSection } from "../progress/store";
import "./chapter-two-story.css";
// Packaged recordings are resolved at build time for offline playback.
const manifests = import.meta.glob<{ clips: VoiceClip[]; language?: string }>(
  "../../lesson02_00_what_is_data/voice/*manifest.json",
  { eager: true, import: "default" },
);
const files = import.meta.glob<string>(
  "../../lesson02_00_what_is_data/voice/*/*.{wav,mp3}",
  { eager: true, query: "?url", import: "default" },
);
export function DataIntroductionStory() {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const counts = [4, 8, 12],
    total = attendanceTotal(counts),
    prediction = total / counts.length,
    actual = 10;
  function board(beat: StoryBeat) {
    if (["gate", "count"].includes(beat.visual))
      return (
        <>
          <h2>{t("Observe one round", "ایک راؤنڈ دیکھیں")}</h2>
          <div
            className="data-story-visitors"
            aria-label={t("Four visitors", "چار آنے والے")}
          >
            {Array.from({ length: counts[0] }, (_, i) => (
              <span key={i} aria-hidden="true">
                <svg viewBox="0 0 40 70">
                  <circle cx="20" cy="12" r="9" fill="#bd8968" />
                  <path
                    d="M11 68V47H8V29q12-12 24 0v18h-3v21H22V47h-4v21z"
                    fill={["#679fa5", "#e1b866", "#7993c5", "#a995bb"][i]}
                  />
                </svg>
              </span>
            ))}
          </div>
          <p>
            {counts[0]}{" "}
            {t(
              "observed visitors · record the count",
              "دیکھے گئے آنے والے · گنتی درج کریں",
            )}
          </p>
        </>
      );
    if (beat.visual === "average")
      return (
        <>
          <h2>{t("A calculated prediction", "حساب سے نکلی پیش گوئی")}</h2>
          <div className="story-board-flow">
            <span dir="ltr">
              ({counts.join(" + ")}) ÷ {counts.length} = {prediction}
            </span>
            <span>
              {t("Estimated next round", "اگلے راؤنڈ کا اندازہ")}: {prediction}
            </span>
          </div>
          <p>
            {t(
              "This is an estimate, not a new observation.",
              "یہ اندازہ ہے، نیا مشاہدہ نہیں۔",
            )}
          </p>
        </>
      );
    if (beat.visual === "actual")
      return (
        <>
          <h2>{t("Check the new round", "نیا راؤنڈ جانچیں")}</h2>
          <div className="story-board-flow">
            <span>
              {t("Prediction", "پیش گوئی")}: {prediction}
            </span>
            <span>
              {t("Observed", "مشاہدہ")}: {actual}
            </span>
            <span>
              {t("Difference", "فرق")}: {Math.abs(actual - prediction)}
            </span>
          </div>
          <p>
            {t(
              "Record what actually happened.",
              "وہی درج کریں جو اصل میں ہوا۔",
            )}
          </p>
        </>
      );
    if (beat.visual === "context")
      return (
        <>
          <h2>{t("Keep the meaning", "مطلب ساتھ رکھیں")}</h2>
          <div className="story-board-flow">
            <span>12 {t("visitors", "آنے والے")}</span>
            <span>12 {t("minutes", "منٹ")}</span>
          </div>
          <p>{t("The number alone is not enough.", "اکیلا عدد کافی نہیں۔")}</p>
        </>
      );
    return (
      <>
        <h2>{t("An observation becomes a record", "مشاہدہ ریکارڈ بنتا ہے")}</h2>
        <div className="story-board-flow">
          {counts.map((count, i) => (
            <span key={i}>
              {t("Round", "راؤنڈ")} {i + 1}: {count} {t("visitors", "آنے والے")}
            </span>
          ))}
        </div>
        <p>
          {t(
            "Observe → record → use → check",
            "دیکھیں ← درج کریں ← استعمال کریں ← جانچیں",
          )}
        </p>
      </>
    );
  }
  return (
    <StoryPlayer
      world={2}
      scenes={story.scenes}
      chapters={[
        { en: "Observe", ur: "مشاہدہ" },
        { en: "Record", ur: "درج کریں" },
        { en: "Use the data", ur: "ڈیٹا استعمال کریں" },
        { en: "Check the guess", ur: "اندازہ جانچیں" },
      ]}
      clips={Object.values(manifests).flatMap((manifest) =>
        manifest.clips.map((clip) => ({
          ...clip,
          language: clip.language ?? manifest.language ?? "en",
        })),
      )}
      urls={Object.fromEntries(
        Object.entries(files).map(([path, url]) => [
          path.split("/voice/")[1],
          url,
        ]),
      )}
      renderBoard={board}
      onComplete={() => markSection("2.0", 0)}
    />
  );
}
