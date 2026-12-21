import { useState, type ReactNode } from "react";
import { BrandLogo } from "./BrandLogo";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "./InterfaceLanguage";
import { HeaderAccount } from "./features/access/HeaderAccount";
import "./course-interface.css";

export function CourseHeader({
  chapter,
  lesson,
  showModelLab = true,
}: {
  chapter?: number;
  lesson?: string;
  showModelLab?: boolean;
}) {
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  return (
    <header className="course-header">
      <a className="brand" href="#/home">
        <BrandLogo />
      </a>
      <nav aria-label={ur ? "صفحے کی ترتیب" : "Course navigation"}>
        <a href="#/home">{ur ? "کورس" : "Course"}</a>
        {showModelLab && <a href="#/model-lab">{ur ? "ٹیوٹوریل" : "Tutorial"}</a>}
        {chapter && (
          <a href={`#/chapter/${chapter}`}>
            {ur ? "باب" : "Chapter"} {chapter}
          </a>
        )}
        {lesson && (
          <span aria-current="page">
            {ur ? "سبق" : "Lesson"} {lesson}
          </span>
        )}
      </nav>
      <InterfaceLanguageSwitch />
      <HeaderAccount />
    </header>
  );
}

const topics: Record<string, { en: string; ur: string }> = {
  "1.1": {
    en: "Artificial intelligence helps computers do jobs like recognizing faces or guessing words. Many AI tools learn patterns from examples. A guess can still be wrong.",
    ur: "مصنوعی ذہانت کمپیوٹر کو چہرے پہچاننے یا الفاظ کا اندازہ لگانے میں مدد دیتی ہے۔ بہت سے اے آئی ٹول مثالوں سے نمونے سیکھتے ہیں۔ اندازہ غلط بھی ہو سکتا ہے۔",
  },
  "1.2": {
    en: "Ordinary software can follow a rule someone wrote. Many AI tools use patterns learned from examples to make a guess. In this lesson, look for how each app makes its decision.",
    ur: "عام سافٹ ویئر لکھے ہوئے اصول پر چل سکتا ہے۔ بہت سے اے آئی ٹول مثالوں سے سیکھے ہوئے نمونوں کی مدد سے اندازہ لگاتے ہیں۔ اس سبق میں دیکھیں کہ ہر ایپ فیصلہ کیسے کرتی ہے۔",
  },
  "2.1": {
    en: "Data is information a computer can work with. It can be words, pictures, or numbers. The useful kind of data depends on the question you want to answer.",
    ur: "ڈیٹا ایسی معلومات ہیں جنہیں کمپیوٹر استعمال کر سکتا ہے۔ یہ الفاظ، تصویریں یا اعداد ہو سکتے ہیں۔ مفید ڈیٹا کا انتخاب سوال کے مطابق ہوتا ہے۔",
  },
  "2.2": {
    en: "A dataset is a collection of examples. A label tells us what one example belongs to. A model can learn from examples and their labels.",
    ur: "ڈیٹا سیٹ مثالوں کا مجموعہ ہے۔ لیبل بتاتا ہے کہ ایک مثال کس گروہ کی ہے۔ ماڈل مثالوں اور ان کے لیبل سے سیکھ سکتا ہے۔",
  },
  "2.3": {
    en: "Data quality means that examples are accurate, useful, and cover the situations we care about. Missing or uneven examples can make a model work better for some cases than others.",
    ur: "اچھے ڈیٹا میں درست اور متعلقہ مثالیں ہوتی ہیں جو ضروری صورتوں کو دکھاتی ہیں۔ مثالیں کم یا غیر متوازن ہوں تو ماڈل کچھ صورتوں میں بہتر اور کچھ میں کمزور ہو سکتا ہے۔",
  },
  "3.1": {
    en: "Learning from examples means a model finds patterns in the examples it sees. It can then use those patterns to make a guess about something new.",
    ur: "مثالوں سے سیکھنے کا مطلب ہے کہ ماڈل مثالوں میں نمونے ڈھونڈتا ہے۔ پھر وہ نئے معاملے پر ان نمونوں سے اندازہ لگا سکتا ہے۔",
  },
  "3.2": {
    en: "Training data teaches a model. Test data checks what it learned using fresh examples it did not see during training.",
    ur: "ٹریننگ ڈیٹا ماڈل کو سکھاتا ہے۔ ٹیسٹ ڈیٹا ایسی نئی مثالوں سے جانچتا ہے جو ٹریننگ میں استعمال نہیں ہوئیں۔",
  },
  "3.3": {
    en: "A model can sometimes find patterns without labels. It can group similar items. A person can then decide what those groups mean.",
    ur: "ماڈل کبھی لیبل کے بغیر بھی نمونے ڈھونڈ سکتا ہے۔ وہ ملتی جلتی چیزوں کو گروہوں میں رکھتا ہے۔ پھر ایک شخص سمجھ سکتا ہے کہ ان گروہوں کا مطلب کیا ہے۔",
  },
  "4.1": {
    en: "Accuracy tells us how many answers a model got right out of all the answers we checked.",
    ur: "درستگی بتاتی ہے کہ جانچے گئے تمام جوابوں میں سے ماڈل کے کتنے جواب صحیح تھے۔",
  },
  "4.2": {
    en: "Two models can get the same number right and still make different mistakes. Looking at the wrong answers helps us see which mistakes matter for the task.",
    ur: "دو ماڈل برابر جواب صحیح دے سکتے ہیں لیکن ان کی غلطیاں مختلف ہو سکتی ہیں۔ غلط جواب دیکھنے سے پتا چلتا ہے کہ کام کے لیے کون سی غلطی اہم ہے۔",
  },
  "4.3": {
    en: "A model can learn too little, or get so used to its training examples that it struggles with new ones. A test on fresh examples helps us tell the difference.",
    ur: "ماڈل بہت کم سیکھ سکتا ہے، یا ٹریننگ کی مثالوں کا اتنا عادی ہو سکتا ہے کہ نئی مثالوں میں مشکل ہو۔ نئی مثالوں پر جانچ ان دونوں حالتوں کا فرق بتاتی ہے۔",
  },
};

export function TopicCopy({ lesson }: { lesson: string }) {
  const { language } = useInterfaceLanguage();
  return <p className="course-topic-copy">{topics[lesson]?.[language]}</p>;
}

export function TopicOpening({
  lesson,
  children,
}: {
  lesson: string;
  children: ReactNode;
}) {
  const { language } = useInterfaceLanguage();
  const [ready, setReady] = useState(false);
  if (ready || !topics[lesson]) return children;
  return (
    <section className="course-topic-opening">
      <h2>
        {language === "ur" ? "پہلے موضوع سمجھیں" : "Understand the topic first"}
      </h2>
      <TopicCopy lesson={lesson} />
      <button type="button" className="primary" onClick={() => setReady(true)}>
        {language === "ur" ? "آواز کے ساتھ سبق چلائیں" : "Play lesson with narration"}
      </button>
    </section>
  );
}
