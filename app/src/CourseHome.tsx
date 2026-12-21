import { CourseHeader } from "./CourseInterface";
import { ChapterSequence } from "./ChapterSequence";
import { ConceptArt } from "./ConceptArt";
import { useInterfaceLanguage } from "./InterfaceLanguage";
import strings from "./shell-strings.json";
import type { PreviewSummary } from "../../chapters/ch01_what_is_ai/ui/quiz/preview-results";

export function CourseHome({ quizSummary }: { quizSummary?: PreviewSummary | null }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  return (
    <div className="app-shell course-shell chapter-overview" dir={language === "ur" ? "rtl" : "ltr"}>
      <CourseHeader chapter={1} />
      <main className="course-main">
        <ChapterSequence
          chapter={1}
          language={language}
          title={strings.c1[language]}
          description={strings.chapter_intro[language]}
          banner={<ConceptArt kind="scan" />}
          lessons={[
            { id: "1.1", title: strings.lesson_one[language], description: strings.detail[language], art: <ConceptArt kind="scan" /> },
            { id: "1.2", title: strings.lesson_two[language], description: strings.lesson_two_detail[language], art: <ConceptArt kind="learn" /> },
            { id: "1.3", title: t("AI in everyday life", "روزمرہ زندگی میں اے آئی"), description: t("Meet Sana and Robo. Explore photo search, voice typing and a phone that suggests what to watch next.", "ثنا اور روبو سے ملیں۔ تصویر کی تلاش، بول کر لکھنا اور فون کی ویڈیو تجاویز آزمائیں۔"), art: <ConceptArt kind="learn" /> },
          ]}
          activity={{
            title: t("Recognition practice", "پہچاننے کی مشق"),
            description: t("Teach the classifier with examples and test its predictions.", "مثالوں سے ماڈل کو سکھائیں اور اس کے اندازے آزمائیں۔"),
            href: "#/chapter/1/activity",
            art: <ConceptArt kind="scan" />,
          }}
          quiz={{
            title: t("Chapter quiz", "باب کا کوئز"),
            description: t("Check your understanding of AI and ordinary software.", "اے آئی اور عام سافٹ ویئر کے بارے میں اپنی سمجھ آزمائیں۔"),
            href: "#/chapter/1/quiz",
            art: <ConceptArt kind="evaluate" />,
            result: quizSummary ? <p>{t("Latest score", "تازہ نتیجہ")} · {quizSummary.last.correct}/{quizSummary.last.total}</p> : undefined,
          }}
        />
      </main>
    </div>
  );
}
