// Active builder: Khuzaima. Source: story-theatre/scripts-1-1.ts, scenes c1–c5.
import type { IconName } from "../../../app/src/features/story-theatre/icons";
export type Copy = { en: string; ur: string };
export type SortGroup = "rule" | "guess";
export const sortCards: { id: string; icon: IconName; title: Copy; group: SortGroup; why: Copy }[] = [
  { id: "face", icon: "face", title: { en: "Face unlock", ur: "چہرے سے فون کھولنا" }, group: "guess", why: { en: "Face unlock uses patterns learned from face examples.", ur: "چہرے سے فون کھولنے میں چہروں کی مثالوں سے سیکھا نمونہ کام آتا ہے۔" } },
  { id: "calc", icon: "calc", title: { en: "Calculator", ur: "کیلکولیٹر" }, group: "rule", why: { en: "A calculator follows fixed arithmetic rules.", ur: "کیلکولیٹر حساب کے مقررہ اصول استعمال کرتا ہے۔" } },
  { id: "torch", icon: "torch", title: { en: "Phone torch", ur: "فون کی ٹارچ" }, group: "rule", why: { en: "The torch follows your on/off command. It does not learn from examples.", ur: "ٹارچ آپ کے جلانے یا بجھانے کے حکم پر چلتی ہے۔ یہ مثالوں سے نہیں سیکھتی۔" } },
  { id: "cat", icon: "cat", title: { en: "Recognise a cat photo", ur: "تصویر میں بلی پہچاننا" }, group: "guess", why: { en: "Recognising a cat in a new picture uses learned patterns.", ur: "نئی تصویر میں بلی پہچاننے کے لیے سیکھے ہوئے نمونے استعمال ہوتے ہیں۔" } },
  { id: "card", icon: "idcard", title: { en: "School card check", ur: "اسکول کارڈ کی جانچ" }, group: "rule", why: { en: "The reader checks a card number against the school list: a fixed rule.", ur: "ریڈر کارڈ کا نمبر اسکول کی فہرست میں دیکھتا ہے: ایک مقررہ اصول۔" } },
  { id: "mic", icon: "mic", title: { en: "Voice helper", ur: "آواز مددگار" }, group: "guess", why: { en: "A voice helper uses learned patterns to recognise spoken words.", ur: "آواز مددگار سیکھے ہوئے نمونوں سے بولے گئے الفاظ پہچانتا ہے۔" } },
];
export const learningSteps: { id: string; icon: IconName; title: Copy; detail: Copy }[] = [
  { id: "examples", icon: "robotFront", title: { en: "Examples", ur: "مثالیں" }, detail: { en: "Show Robo's photos", ur: "روبو کی تصویریں دکھائیں" } },
  { id: "pattern", icon: "brain", title: { en: "Pattern", ur: "نمونہ" }, detail: { en: "Learn what repeats", ur: "مشترک بات سیکھیں" } },
  { id: "guess", icon: "robotSmile", title: { en: "Guess", ur: "اندازہ" }, detail: { en: "Try a new photo", ur: "نئی تصویر آزمائیں" } },
];
export function isLearningOrder(ids: readonly string[]) {
  return ids.length === learningSteps.length && learningSteps.every((s, i) => ids[i] === s.id);
}
