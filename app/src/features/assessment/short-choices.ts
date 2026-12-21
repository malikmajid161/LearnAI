import type { Text } from "./types";
/** Tap-to-answer words for the short question in each lesson quiz, so typing is optional. */
export const shortChoices: Record<string, Text[]> = {
  "1.1": [{ en: "machine", ur: "مشین" }, { en: "software", ur: "سافٹ ویئر" }, { en: "book", ur: "کتاب" }],
  "1.2": [{ en: "rules", ur: "اصول" }, { en: "guesses", ur: "اندازے" }, { en: "pictures", ur: "تصویریں" }],
  "1.3": [{ en: "password", ur: "پاس ورڈ" }, { en: "calculation", ur: "حساب" }, { en: "recommendation", ur: "تجویز" }],
  "2.0": [{ en: "battery", ur: "بیٹری" }, { en: "data", ur: "ڈیٹا" }, { en: "screen", ur: "اسکرین" }],
  "2.1": [{ en: "colour", ur: "رنگ" }, { en: "password", ur: "پاس ورڈ" }, { en: "unit", ur: "اکائی" }],
  "2.2": [{ en: "label", ur: "لیبل" }, { en: "row", ur: "قطار" }, { en: "battery", ur: "بیٹری" }],
  "2.3": [{ en: "known", ur: "معلوم" }, { en: "zero", ur: "صفر" }, { en: "unknown", ur: "نامعلوم" }],
  "3.1": [{ en: "testing", ur: "ٹیسٹ" }, { en: "training", ur: "تربیت" }, { en: "printing", ur: "پرنٹنگ" }],
  "3.2": [{ en: "test set", ur: "ٹیسٹ حصہ" }, { en: "training set", ur: "تربیتی حصہ" }, { en: "label", ur: "لیبل" }],
  "3.3": [{ en: "counting", ur: "گنتی" }, { en: "printing", ur: "پرنٹنگ" }, { en: "clustering", ur: "گروہ بندی" }],
  "4.1": [{ en: "speed", ur: "رفتار" }, { en: "accuracy", ur: "درستگی" }, { en: "size", ur: "سائز" }],
  "4.2": [{ en: "false positive", ur: "غلط مثبت" }, { en: "correct", ur: "درست" }, { en: "false negative", ur: "غلط منفی" }],
  "4.3": [{ en: "overfitting", ur: "اوورفٹنگ" }, { en: "underfitting", ur: "انڈرفٹنگ" }, { en: "clustering", ur: "گروہ بندی" }],
};
