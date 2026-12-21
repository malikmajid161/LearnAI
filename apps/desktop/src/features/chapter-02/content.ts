// Content implementation. Owner: Majid.
import one from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_01_types_of_data/learning.json";
import two from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_02_labels_and_datasets/learning.json";
import three from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_03_data_quality_and_bias/learning.json";
import strings from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/strings.json";
export type Language = "en" | "ur";
export type Text = { en: string; ur: string };
export const lessons = [one, two, three];
export type Lesson = typeof one;
export const ui = (id: keyof typeof strings, lang: Language) =>
  strings[id][lang];
export const label = (en: string, ur: string): Text => ({ en, ur });

const conceptUrdu: Record<string, string> = {
  "data-types": "ڈیٹا کی اقسام",
  units: "اکائیاں",
  representation: "ڈیٹا کی صورتیں",
  meaning: "معلومات کا مطلب",
  "task-evidence": "کام کے لیے مناسب معلومات",
  example: "مثال",
  feature: "خصوصیت",
  label: "لیبل",
  roles: "مثال کے حصے",
  distance: "فاصلہ",
  dataset: "ڈیٹا سیٹ",
  coverage: "مثالوں کی نمائندگی",
  test: "جانچ",
  limits: "ماڈل کی حدود",
  missing: "نامکمل معلومات",
  duplicates: "نقل شدہ مثالیں",
  "wrong-label": "غلط لیبل",
  quality: "ڈیٹا کا معیار",
  bias: "نمونے کی جانبداری",
  "group-results": "گروپ کے نتائج",
  "fair-test": "منصفانہ موازنہ",
};
export const conceptLabel = (id: string, lang: Language) =>
  lang === "ur" ? (conceptUrdu[id] ?? id) : id.replaceAll("-", " ");
