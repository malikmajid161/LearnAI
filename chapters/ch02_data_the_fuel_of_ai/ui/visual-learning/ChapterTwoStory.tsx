import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import {
  StoryPlayer,
  type StoryBeat,
  type StoryText,
  type VoiceClip,
} from "../../../../app/src/features/narrated-learning/StoryPlayer";
import { TopicArt } from "../../../ch01_what_is_ai/ui/lesson-01-03/EverydayArt";
import { SchoolObjectArt } from "./SchoolObjectArt";
import {
  attendanceTotal,
  characterCount,
  evaluate,
  gardenTest,
  inspect,
  pixels,
  predict,
  qualityRows,
  recycling,
  type Sample,
} from "../data/models";
import { markSection } from "../progress/store";
import { lessons } from "../content";
import one from "../../lesson02_01_types_of_data/story.json";
import two from "../../lesson02_02_labels_and_datasets/story.json";
import three from "../../lesson02_03_data_quality_and_bias/story.json";
import { StoryTheatre } from "../../../../app/src/features/story-theatre/StoryTheatre";
import { theatreLessons } from "../../../../app/src/features/story-theatre/registry";
import "./chapter-two-story.css";

// Resolve the shared voice profile together with the original offline recordings.
const manifests = import.meta.glob<{ clips: VoiceClip[]; language?: string }>(
  "../../lesson*/voice/*manifest.json",
  { eager: true, import: "default" },
);
const files = import.meta.glob<string>("../../lesson*/voice/*/*.{wav,mp3}", {
  eager: true,
  query: "?url",
  import: "default",
});
const chapterNames: StoryText[][] = [
  [
    { en: "The school fair", ur: "اسکول کا میلہ" },
    { en: "Words have meaning", ur: "الفاظ کا مطلب" },
    { en: "Pictures and pixels", ur: "تصویریں اور پکسل" },
    { en: "Sound over time", ur: "وقت کے ساتھ آواز" },
    { en: "Numbers need context", ur: "اعداد کو وضاحت چاہیے" },
    { en: "Choose useful information", ur: "مفید معلومات چنیں" },
  ],
  [
    { en: "A recycling problem", ur: "ری سائیکلنگ کا سوال" },
    { en: "Describe one example", ur: "ایک مثال بیان کریں" },
    { en: "Name the answer", ur: "جواب کا نام دیں" },
    { en: "Follow a real guess", ur: "حساب سے نکلا اندازہ" },
    { en: "A wrong teaching answer", ur: "سکھانے کا غلط جواب" },
    { en: "Check the collection", ur: "مجموعہ جانچیں" },
  ],
  [
    { en: "The garden question", ur: "باغ کا سوال" },
    { en: "Missing is not zero", ur: "خالی، صفر نہیں" },
    { en: "A copy is not variety", ur: "نقل سے تنوع نہیں بڑھتا" },
    { en: "Check what is recorded", ur: "درج معلومات جانچیں" },
    { en: "Look at both groups", ur: "دونوں گروہ دیکھیں" },
    { en: "Improve and test again", ur: "بہتر کریں، پھر جانچیں" },
  ],
];

export function ChapterTwoStory({ index }: { index: number }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const story = [one, two, three][index];
  const theatre = theatreLessons["2." + (index + 1)];
  const folder = [
    "lesson02_01_types_of_data",
    "lesson02_02_labels_and_datasets",
    "lesson02_03_data_quality_and_bias",
  ][index];
  const clips = Object.entries(manifests)
    .filter(([path]) => path.includes(`/${folder}/`))
    .flatMap(([, manifest]) =>
      manifest.clips.map((clip) => ({
        ...clip,
        language: clip.language ?? manifest.language ?? "en",
      })),
    );
  const urls = Object.fromEntries(
    Object.entries(files)
      .filter(([path]) => path.includes(`/${folder}/`))
      .map(([path, url]) => [path.split("/voice/")[1], url]),
  );
  const label = (name: string) =>
    ({
      bottle: t("Bottle", "بوتل"),
      can: t("Can", "کین"),
      healthy: t("Healthy", "صحت مند"),
      damaged: t("Damaged", "خراب"),
      unknown: t("Unknown", "نامعلوم"),
    })[name] ?? name;
  function sampleTable(rows: Sample[], highlighted?: string) {
    return (
      <table className="data-story-table">
        <thead>
          <tr>
            <th>{t("Example", "مثال")}</th>
            <th>{t("Width", "چوڑائی")}</th>
            <th>{t("Height", "اونچائی")}</th>
            <th>{t("Label", "لیبل")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              data-highlight={row.id === highlighted || undefined}
            >
              <td>{row.id}</td>
              <td>{row.x ?? "?"}</td>
              <td>{row.y ?? "?"}</td>
              <td>{label(row.label)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  function groupResults(rows: Sample[]) {
    const result = evaluate(rows, gardenTest);
    return (
      <>
        <h2>{t("Check each group", "ہر گروہ جانچیں")}</h2>
        <div className="data-story-groups">
          {Object.entries(result.groups).map(([name, outcome]) => (
            <article key={name}>
              <SchoolObjectArt kind="leaf" />
              <h3>{name === "sun" ? t("Sun", "دھوپ") : t("Shade", "سایہ")}</h3>
              <strong>
                {outcome.correct} / {outcome.total}
              </strong>
              <p>{t("correct on new leaves", "نئے پتوں پر درست")}</p>
            </article>
          ))}
        </div>
        <p>
          {t("Total", "کل")}: {result.correct} / {result.total}
        </p>
      </>
    );
  }
  function board(beat: StoryBeat) {
    if (index === 0) {
      if (["fair", "four-types"].includes(beat.visual))
        return (
          <>
            <h2>
              {t(
                "Information comes in different forms",
                "معلومات کی الگ صورتیں",
              )}
            </h2>
            <div className="data-story-four">
              {["text", "photo", "voice", "numbers"].map((kind, i) => (
                <div className="story-board-card" key={kind}>
                  {kind === "photo" || kind === "voice" ? (
                    <TopicArt kind={kind} />
                  ) : (
                    <SchoolObjectArt
                      kind={kind === "text" ? "text" : "numbers"}
                    />
                  )}
                  <span>
                    {
                      [
                        t("Text", "متن"),
                        t("Images", "تصاویر"),
                        t("Audio", "آواز"),
                        t("Numbers", "اعداد"),
                      ][i]
                    }
                  </span>
                </div>
              ))}
            </div>
          </>
        );
      if (beat.visual === "text")
        return (
          <>
            <div className="story-board-single">
              <SchoolObjectArt kind="text" />
            </div>
            <h2>{t("Fair opens at 9.", "میلہ نو بجے کھلے گا۔")}</h2>
            <p>
              {characterCount("Fair opens at 9.")}{" "}
              {t(
                "characters in the English message",
                "انگریزی پیغام میں حروف اور علامتیں",
              )}
            </p>
            <p>
              {t("Count is not the same as meaning.", "گنتی اور مطلب الگ ہیں۔")}
            </p>
          </>
        );
      if (beat.visual === "image")
        return (
          <>
            <div className="story-board-single">
              <TopicArt kind="photo" />
            </div>
            <h2>
              {t("What does the stall look like?", "اسٹال کیسا نظر آتا ہے؟")}
            </h2>
            <p>
              {t("An image records appearance.", "تصویر شکل و صورت دکھاتی ہے۔")}
            </p>
          </>
        );
      if (beat.visual === "pixels")
        return (
          <>
            <h2>{t("A tiny pixel picture", "پکسل کی چھوٹی تصویر")}</h2>
            <div className="data-story-pixels">
              {Array.from({ length: pixels(4) }, (_, i) => (
                <i
                  key={i}
                  style={{
                    background: ["#7cbaa0", "#ebca82", "#95b9db", "#f5ecd7"][
                      (i + Math.floor(i / 4)) % 4
                    ],
                  }}
                />
              ))}
            </div>
            <p>
              4 × 4 = {pixels(4)} {t("pixels", "پکسل")}
            </p>
          </>
        );
      if (beat.visual === "audio")
        return (
          <>
            <div className="story-board-single">
              <TopicArt kind="voice" />
            </div>
            <h2>{t("Sound over time", "وقت کے ساتھ آواز")}</h2>
            <div className="data-story-wave" aria-hidden="true">
              {[12, 25, 42, 20, 50, 32, 18, 44, 26, 12, 36, 50, 18, 30, 14].map(
                (height, i) => (
                  <i key={i} style={{ height }} />
                ),
              )}
            </div>
            <p>
              {t(
                "A recording can keep voice and tone.",
                "ریکارڈنگ آواز اور لہجہ محفوظ کر سکتی ہے۔",
              )}
            </p>
          </>
        );
      if (beat.visual === "counts")
        return (
          <>
            <h2>{t("Visitor counts", "آنے والوں کی گنتی")}</h2>
            <div className="story-board-flow">
              {[4, 5, 3].map((count, i) => (
                <span key={i}>
                  {t("Stall", "اسٹال")} {i + 1}: {count}
                </span>
              ))}
            </div>
            <h3>4 + 5 + 3 = {attendanceTotal([4, 5, 3])}</h3>
          </>
        );
      if (beat.visual === "units")
        return (
          <>
            <h2>
              {t("The same number, different meanings", "ایک عدد، الگ مطلب")}
            </h2>
            <div className="story-board-flow">
              <span>12 {t("visitors", "آنے والے")}</span>
              <span>12 {t("centimetres", "سینٹی میٹر")}</span>
            </div>
            <p>{t("Record what was measured.", "لکھیں کہ کیا ناپا گیا۔")}</p>
          </>
        );
      return (
        <>
          <h2>{t("Start with the question", "سوال سے شروع کریں")}</h2>
          <div className="story-board-flow">
            <span>
              {t("Hear the announcement → audio", "اعلان سننا ← آواز")}
            </span>
            <span>
              {t("Compare visitors → counts", "آنے والوں کا موازنہ ← گنتی")}
            </span>
          </div>
        </>
      );
    }
    if (index === 1) {
      const query = { x: 2.5, y: 7.5 };
      const wrong = recycling.map((row) =>
        row.id === "b1" ? { ...row, label: "can" } : row,
      );
      const rows = ["wrong-label", "wrong-result"].includes(beat.visual)
        ? wrong
        : recycling;
      const prediction = predict(rows, query.x, query.y);
      if (["recycling", "containers"].includes(beat.visual))
        return (
          <>
            <h2>
              {t(
                "One task: sort containers",
                "ایک کام: بوتلیں اور کین الگ کرنا",
              )}
            </h2>
            <div className="story-board-cards">
              {["bottle", "can"].map((kind) => (
                <div className="story-board-card" key={kind}>
                  <SchoolObjectArt kind={kind as "bottle" | "can"} />
                  <span>{label(kind)}</span>
                </div>
              ))}
            </div>
            <p>
              {t(
                "Checked examples form our dataset.",
                "جانچی ہوئی مثالیں ہمارا ڈیٹا سیٹ بنتی ہیں۔",
              )}
            </p>
          </>
        );
      if (["row", "features", "label"].includes(beat.visual))
        return (
          <>
            <h2>
              {beat.visual === "label"
                ? t("Label = the teaching answer", "لیبل = سکھانے والا جواب")
                : t("One row, one example", "ایک قطار، ایک مثال")}
            </h2>
            {sampleTable(recycling.slice(0, 1))}
            <p>
              {t(
                "Width and height describe the drawing. Bottle names its group.",
                "چوڑائی اور اونچائی تصویر بیان کرتی ہیں۔ بوتل اس کا گروہ بتاتی ہے۔",
              )}
            </p>
          </>
        );
      if (beat.visual === "purpose")
        return (
          <>
            <div className="story-board-single">
              <SchoolObjectArt kind="bottle" />
            </div>
            <h2>{t("The task decides the label", "کام کے مطابق لیبل")}</h2>
            <div className="story-board-flow">
              <span>{t("Container type → bottle", "چیز کی قسم ← بوتل")}</span>
              <span>
                {t(
                  "Recycling check → recyclable",
                  "ری سائیکلنگ کی جانچ ← قابل بازیافت",
                )}
              </span>
            </div>
          </>
        );
      if (beat.visual === "new-container")
        return (
          <>
            <h2>{t("A fresh example", "ایک نئی مثال")}</h2>
            <div className="story-board-single">
              <SchoolObjectArt kind="bottle" />
            </div>
            <p>
              {t("Width", "چوڑائی")}: {query.x} · {t("Height", "اونچائی")}:{" "}
              {query.y}
            </p>
            <p>
              {t(
                "Its answer is hidden from the model.",
                "اس کا جواب ماڈل سے چھپا ہے۔",
              )}
            </p>
          </>
        );
      if (
        ["nearest", "wrong-label", "wrong-result", "repair"].includes(
          beat.visual,
        )
      )
        return (
          <>
            <h2>
              {["wrong-label", "wrong-result"].includes(beat.visual)
                ? t("One teaching label changed", "سکھانے کا ایک لیبل بدل گیا")
                : t("Compare the measurements", "پیمائشیں ملائیں")}
            </h2>
            {sampleTable(rows, prediction.nearest ?? undefined)}
            <p>
              {t("New drawing", "نئی تصویر")}: {query.x}, {query.y}
            </p>
            <h3>
              {t("Calculated guess", "حساب سے نکلا اندازہ")}:{" "}
              {label(prediction.label)}
            </h3>
            <p>
              {t("Nearest example", "قریب ترین مثال")}: {prediction.nearest}
            </p>
          </>
        );
      return (
        <>
          <h2>{t("A useful dataset", "ایک مفید ڈیٹا سیٹ")}</h2>
          <div className="story-board-flow">
            <span>
              {t("Examples: one item per row", "مثالیں: ہر قطار میں ایک چیز")}
            </span>
            <span>
              {t(
                "Features: information about it",
                "خصوصیات: اس کے بارے میں معلومات",
              )}
            </span>
            <span>
              {t("Label: the answer for the task", "لیبل: کام کا جواب")}
            </span>
          </div>
        </>
      );
    }
    if (["group-test", "improved-test"].includes(beat.visual))
      return groupResults(
        qualityRows(beat.visual === "improved-test" ? "coverage" : "clean"),
      );
    if (
      ["missing", "missing-check", "duplicate", "duplicate-check"].includes(
        beat.visual,
      )
    ) {
      const mode = beat.visual.startsWith("missing") ? "missing" : "duplicate";
      const report = inspect(qualityRows(mode));
      return (
        <>
          <h2>
            {mode === "missing"
              ? t("A blank is not zero", "خالی خانہ صفر نہیں")
              : t("A copied row is not new", "نقل کی قطار نئی نہیں")}
          </h2>
          <div className="story-board-single">
            <SchoolObjectArt kind="leaf" />
          </div>
          <div className="data-story-stat">
            <span>
              {t("Missing rows", "نامکمل قطاریں")}: <b>{report.missing}</b>
            </span>
            <span>
              {t("Duplicate rows", "نقل کی قطاریں")}: <b>{report.duplicates}</b>
            </span>
            <span>
              {t("Usable unique rows", "مفید الگ قطاریں")}:{" "}
              <b>{report.usable.length}</b>
            </span>
          </div>
        </>
      );
    }
    if (["garden", "sun-only", "coverage"].includes(beat.visual))
      return (
        <>
          <h2>
            {beat.visual === "coverage"
              ? t("Which group is missing?", "کون سا گروہ رہ گیا؟")
              : t(
                  "Does our data show the garden?",
                  "کیا ڈیٹا پورا باغ دکھاتا ہے؟",
                )}
          </h2>
          <div className="data-story-groups">
            {["sun", "shade"].map((group) => (
              <article key={group}>
                <SchoolObjectArt kind="leaf" />
                <h3>
                  {group === "sun" ? t("Sun", "دھوپ") : t("Shade", "سایہ")}
                </h3>
                <strong>
                  {
                    qualityRows("clean").filter((row) => row.group === group)
                      .length
                  }
                </strong>
                <p>{t("teaching examples", "سکھانے کی مثالیں")}</p>
              </article>
            ))}
          </div>
        </>
      );
    if (beat.visual === "leaf-wrong")
      return (
        <>
          <div className="story-board-single">
            <SchoolObjectArt kind="leaf" />
          </div>
          <h2>{t("Check the teaching answer", "سکھانے والا جواب جانچیں")}</h2>
          <p>{t("Actual condition: healthy", "اصل حالت: صحت مند")}</p>
          <p>{t("Recorded label: damaged", "درج لیبل: خراب")}</p>
        </>
      );
    return (
      <>
        <h2>
          {t(
            "Check the data before trusting the answer",
            "جواب پر بھروسا کرنے سے پہلے ڈیٹا جانچیں",
          )}
        </h2>
        <div className="story-board-flow">
          <span>
            {t("Missing values and duplicates", "نامکمل قدریں اور نقل")}
          </span>
          <span>{t("Wrong labels", "غلط لیبل")}</span>
          <span>{t("Missing groups", "رہ جانے والے گروہ")}</span>
        </div>
      </>
    );
  }
  if (theatre)
    return (
      <StoryTheatre
        key={story.id}
        prefix={theatre.prefix}
        chapters={theatre.chapters}
        lines={theatre.lines}
        onComplete={() =>
          lessons[index].sections
            .map((_, i) => markSection(story.id, i))
            .every(Boolean)
        }
      />
    );
  return (
    <StoryPlayer
      world={2}
      key={story.id}
      scenes={story.scenes}
      chapters={chapterNames[index]}
      clips={clips}
      urls={urls}
      renderBoard={board}
      onComplete={() => {
        // Preserve old section indices and existing records while replacing their presentation.
        return lessons[index].sections
          .map((_, i) => markSection(story.id, i))
          .every(Boolean);
      }}
    />
  );
}
