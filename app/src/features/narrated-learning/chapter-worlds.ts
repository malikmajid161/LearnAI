import dataRoom from "./assets/chapter-2-room.webp?url";
import workshop from "./assets/chapter-3-room.webp?url";
import studio from "./assets/chapter-4-room.webp?url";
import classroom from "../../../../chapters/ch01_what_is_ai/lesson01_01_what_is_ai/assets/classroom-modern.webp?url";
export const chapterWorlds = {
  1: {
    room: classroom,
    human: { en: "Learning guide", ur: "تعلیمی رہنما" },
    title: { en: "The discovery classroom", ur: "دریافت کی جماعت" },
    method: [
      { en: "Observe", ur: "دیکھیں" },
      { en: "Understand", ur: "سمجھیں" },
      { en: "Check", ur: "جانچیں" },
    ],
  },
  2: {
    room: dataRoom,
    human: { en: "Data explorer", ur: "ڈیٹا کا کھوجی" },
    title: { en: "The evidence station", ur: "معلومات کی تحقیق" },
    method: [
      { en: "Collect", ur: "جمع کریں" },
      { en: "Describe", ur: "بیان کریں" },
      { en: "Check", ur: "جانچیں" },
    ],
  },
  3: {
    room: workshop,
    human: { en: "Workshop mentor", ur: "ورکشاپ کا رہنما" },
    title: { en: "The learning workshop", ur: "سیکھنے کی ورکشاپ" },
    method: [
      { en: "Collect examples", ur: "مثالیں جمع کریں" },
      { en: "Update the model", ur: "ماڈل بہتر کریں" },
      { en: "Try a new input", ur: "نئی معلومات آزمائیں" },
      { en: "Explain the result", ur: "نتیجہ سمجھیں" },
    ],
  },
  4: {
    room: studio,
    human: { en: "Test specialist", ur: "جانچ کا ماہر" },
    title: { en: "The model testing studio", ur: "ماڈل کی جانچ کا اسٹوڈیو" },
    method: [
      { en: "Take a held-out case", ur: "الگ رکھی مثال لیں" },
      { en: "Compare both answers", ur: "دونوں جواب ملائیں" },
      { en: "Count the outcomes", ur: "نتائج گنیں" },
      { en: "Review the errors", ur: "غلطیاں دیکھیں" },
    ],
  },
  5: {
    room: workshop,
    human: { en: "Network guide", ur: "نیٹ ورک کی رہنما" },
    title: { en: "The neural network lab", ur: "نیورل نیٹ ورک کی لیب" },
    method: [
      { en: "Give it inputs", ur: "ان پٹ دیں" },
      { en: "Apply the weights", ur: "وزن لگائیں" },
      { en: "Add and squeeze", ur: "جمع کریں اور سمیٹیں" },
      { en: "Read the answer", ur: "جواب پڑھیں" },
    ],
  },
  6: {
    room: workshop,
    human: { en: "Vision guide", ur: "بصارت کی رہنما" },
    title: { en: "The computer vision lab", ur: "کمپیوٹر ویژن لیب" },
    method: [
      { en: "Split into pixels", ur: "پکسلز میں بانٹیں" },
      { en: "Read the numbers", ur: "اعداد پڑھیں" },
      { en: "Slide a filter", ur: "فلٹر سرکائیں" },
      { en: "Find the pattern", ur: "انداز ڈھونڈیں" },
    ],
  },
  8: {
    room: workshop,
    human: { en: "Language guide", ur: "زبان کی رہنما" },
    title: { en: "The language lab", ur: "زبان کی لیب" },
    method: [
      { en: "Split into tokens", ur: "ٹوکنز میں بانٹیں" },
      { en: "Count patterns", ur: "انداز گنیں" },
      { en: "Retrieve a source", ur: "ماخذ ڈھونڈیں" },
      { en: "Check the support", ur: "بنیاد جانچیں" },
    ],
  },
  9: {
    room: workshop,
    human: { en: "Prompt guide", ur: "پرامپٹ کی رہنما" },
    title: { en: "The prompt workshop", ur: "پرامپٹ ورکشاپ" },
    method: [
      { en: "State the task", ur: "کام بتائیں" },
      { en: "Add context", ur: "پس منظر دیں" },
      { en: "Change one thing", ur: "ایک چیز بدلیں" },
      { en: "Check the result", ur: "نتیجہ جانچیں" },
    ],
  },
  10: {
    room: workshop,
    human: { en: "Ethics guide", ur: "ذمہ داری کی رہنما" },
    title: { en: "The responsible AI desk", ur: "ذمہ دار اے آئی ڈیسک" },
    method: [
      { en: "Look at who is missing", ur: "دیکھیں کون رہ گیا" },
      { en: "Protect personal data", ur: "ذاتی معلومات بچائیں" },
      { en: "Find the source", ur: "ماخذ ڈھونڈیں" },
      { en: "Share carefully", ur: "احتیاط سے شیئر کریں" },
    ],
  },
} as const;
