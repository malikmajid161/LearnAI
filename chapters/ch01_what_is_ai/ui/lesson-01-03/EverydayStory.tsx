import { LectureFooter } from "../../../../app/src/features/narrated-learning/LectureFooter";
import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import {
  StoryPlayer,
  type StoryBeat,
  type VoiceClip,
} from "../../../../app/src/features/narrated-learning/StoryPlayer";
import { markChapterOneLessonComplete } from "../learning-progress";
import story from "../../lesson01_03_ai_in_everyday_life/story.json";
import english from "../../lesson01_03_ai_in_everyday_life/voice/manifest.json";
import { TopicArt } from "./EverydayArt";
import { recommend, topics, videos } from "./recommendation";

// Include the common narrator profile in the offline asset catalogue.
const voiceFiles = import.meta.glob<string>(
  "../../lesson01_03_ai_in_everyday_life/voice/*/*.{wav,mp3}",
  { eager: true, query: "?url", import: "default" },
);
const urduFiles = import.meta.glob<{ clips: VoiceClip[] }>(
  "../../lesson01_03_ai_in_everyday_life/voice/*manifest.json",
  { eager: true, import: "default" },
);
const urls = Object.fromEntries(
  Object.entries(voiceFiles).map(([path, url]) => [
    path.split("/voice/")[1],
    url,
  ]),
);
const chapters = [
  { en: "A phone mystery", ur: "فون کا ایک سوال" },
  { en: "Follow a suggestion", ur: "تجویز کیسے بنتی ہے؟" },
  { en: "The information changes", ur: "معلومات بدلتی ہیں" },
  { en: "Everyday AI jobs", ur: "اے آئی کے روزمرہ کام" },
  { en: "A guess has limits", ur: "اندازے کی حد ہوتی ہے" },
  { en: "The idea to remember", ur: "یاد رکھنے والی بات" },
];

export function EverydayStory() {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  function board(beat: StoryBeat) {
    const changed = beat.visual.startsWith("changed");
    const history = changed
      ? ["paint", "paint", "moon"]
      : ["cricket", "cricket", "moon"];
    const result = recommend(history)!;
    if (["history", "changed-history"].includes(beat.visual))
      return (
        <>
          <h2>{t("Sana's example views", "ثنا کے فرضی ویوز")}</h2>
          <div className="story-board-cards">
            {history.map((id, i) => {
              const item = videos.find((entry) => entry.id === id)!;
              return (
                <div className="story-board-card" key={i}>
                  <TopicArt kind={item.topic} />
                  <span>{item.title[language]}</span>
                </div>
              );
            })}
          </div>
        </>
      );
    if (beat.visual === "profile")
      return (
        <>
          <h2>{t("What appears most often?", "کون سا موضوع زیادہ ہے؟")}</h2>
          <div className="story-board-bars">
            {topics.map((topic) => (
              <div key={topic.id}>
                <span>{topic.name[language]}</span>
                <meter min={0} max={3} value={result.counts[topic.id]} />
                <b>{result.counts[topic.id]}</b>
              </div>
            ))}
          </div>
        </>
      );
    if (["recommend", "changed-result"].includes(beat.visual))
      return (
        <>
          <p>
            {t(
              "Model's calculated top suggestion",
              "ماڈل کی حساب سے نکلی پہلی تجویز",
            )}
          </p>
          <div className="story-board-single">
            <TopicArt kind={result.best[0].topic} />
          </div>
          <h2>{result.best[0].title[language]}</h2>
          <p>
            {t(
              "The most common topic in the example views",
              "فرضی ویوز میں سب سے زیادہ بار آنے والا موضوع",
            )}
          </p>
        </>
      );
    if (["photo", "voice"].includes(beat.visual))
      return (
        <>
          <div className="story-board-single">
            <TopicArt kind={beat.visual === "photo" ? "photo" : "voice"} />
          </div>
          <h2>
            {beat.visual === "photo"
              ? t("Photo search", "تصویر کی تلاش")
              : t("Voice typing", "بول کر لکھنا")}
          </h2>
          <p>
            {beat.visual === "photo"
              ? t(
                  "Pictures → learned visual patterns → matching photos",
                  "تصویریں ← سیکھی ہوئی پہچان ← ملتی تصویریں",
                )
              : t(
                  "Speech recording → learned sound patterns → words",
                  "بولنے کی ریکارڈنگ ← آواز کی پہچان ← الفاظ",
                )}
          </p>
        </>
      );
    if (["everyday", "jobs"].includes(beat.visual))
      return (
        <>
          <h2>{t("Different tools. Different jobs.", "الگ ٹول۔ الگ کام۔")}</h2>
          <div className="story-board-cards">
            {(["spark", "photo", "voice"] as const).map((kind, i) => (
              <div className="story-board-card" key={kind}>
                <TopicArt kind={kind} />
                <span>
                  {
                    [
                      t("Suggest", "تجویز"),
                      t("Find photos", "تصویر ڈھونڈنا"),
                      t("Type speech", "بول کر لکھنا"),
                    ][i]
                  }
                </span>
              </div>
            ))}
          </div>
        </>
      );
    if (beat.visual === "limit")
      return (
        <>
          <div className="story-board-single">
            <TopicArt kind="art" />
          </div>
          <h2>{t("Today, I want to paint!", "آج میں پینٹنگ چاہتی ہوں!")}</h2>
          <p>
            {t(
              "Past views do not tell the whole story.",
              "پچھلے ویوز پوری بات نہیں بتاتے۔",
            )}
          </p>
        </>
      );
    if (["recap", "data"].includes(beat.visual))
      return (
        <>
          <h2>
            {beat.visual === "data"
              ? t("It starts with data", "آغاز ڈیٹا سے ہوتا ہے")
              : t("Follow the information", "معلومات کا راستہ دیکھیں")}
          </h2>
          <div className="story-board-flow">
            <span>{t("Information", "معلومات")}</span>
            <span>{t("Learned patterns", "سیکھی ہوئی پہچان")}</span>
            <span>{t("A suggestion or a guess", "تجویز یا اندازہ")}</span>
          </div>
          <p>{t("Then check the result.", "پھر نتیجہ جانچیں۔")}</p>
        </>
      );
    return (
      <>
        <div className="story-board-single">
          <TopicArt kind="sport" />
        </div>
        <h2>{t("Why this video?", "یہ ویڈیو کیوں؟")}</h2>
        <p>
          {t(
            "Yesterday: cricket. Today: a football suggestion.",
            "کل: کرکٹ۔ آج: فٹ بال کی تجویز۔",
          )}
        </p>
      </>
    );
  }
  return (
    <>
      <StoryPlayer
        world={1}
        scenes={story.scenes}
        chapters={chapters}
        clips={[
          ...english.clips,
          ...Object.values(urduFiles).flatMap((entry) => entry.clips),
        ]}
        urls={urls}
        renderBoard={board}
        onComplete={() => markChapterOneLessonComplete("1.3")}
      />
      <LectureFooter lesson="1.3" />
    </>
  );
}
