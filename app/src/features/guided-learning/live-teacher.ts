// What the teacher asks and says while a student changes a lesson's parameter. Every number comes from calculateScene.
import { calculateScene, guidedSettings, type SceneSettings } from "./scene-state";
import type { Bilingual, Language } from "./catalog";

type Key = "steps" | "share" | "groups" | "threshold" | "neighbours";
type Control = { key: string; min: number; max: number; step: number; label: Bilingual };
export type Tile = "good" | "bad" | "off";
type Lesson = {
  control: Control;
  takeaway: Bilingual;
  /** Lessons without a guided model draw their own grid of boxes. */
  tiles?: (value: number) => Tile[];
  from: number;
  to: number;
  question: Bilingual;
  choices: Record<"more" | "same" | "less", Bilingual>;
  measure: (value: number) => number;
  explain: (value: number, t: (en: string, ur: string) => string) => string;
};

const settings = (kind: string, key: Key, value: number): SceneSettings => ({
  ...guidedSettings(kind, 0),
  ...(kind === "accuracy" || kind === "matrix" ? { balanced: true } : {}),
  [key]: value,
});
const metric = (kind: string, key: Key, value: number, name: string) =>
  String(calculateScene(kind, settings(kind, key, value)).metrics.find((m) => m.key === name)?.value ?? "");
const num = (text: string) => parseFloat(text);
const b = (en: string, ur: string): Bilingual => ({ en, ur });

export const liveLessons: Record<string, Lesson> = {
  perceptron: {
    takeaway: b("A model learns by correcting its mistakes.", "ماڈل اپنی غلطیاں سدھار کر سیکھتا ہے۔"),
    control: { key: "steps", min: 0, max: 40, step: 1, label: b("Times the robot has practised", "روبوٹ نے کتنی بار مشق کی") },
    from: 0, to: 40,
    question: b("The robot has not practised yet. If it practises 40 times, how many balls will it get right?", "روبوٹ نے ابھی مشق نہیں کی۔ اگر وہ 40 بار مشق کرے تو کتنی گیندیں صحیح پہچانے گا؟"),
    choices: { more: b("More", "زیادہ"), same: b("The same", "اتنی ہی"), less: b("Fewer", "کم") },
    measure: (v) => num(metric("perceptron", "steps", v, "correct")),
    explain: (v, t) => {
      const [right, total] = metric("perceptron", "steps", v, "correct").split(" / ").map(Number);
      return right === total
        ? t(`It has practised ${v} times and gets all ${total} right. Each mistake moved its line a little, until the line separated the two kinds of ball.`, `اس نے ${v} بار مشق کی اور تمام ${total} صحیح ہیں۔ ہر غلطی نے اس کی لکیر کو تھوڑا سرکایا، یہاں تک کہ لکیر نے دونوں قسم کی گیندیں الگ کر دیں۔`)
        : t(`After ${v} practice steps it gets ${right} of ${total} right. It has not found a good line yet. Give it more practice.`, `${v} بار مشق کے بعد ${total} میں سے ${right} صحیح ہیں۔ اسے ابھی اچھی لکیر نہیں ملی۔ اسے اور مشق کرنے دیں۔`);
    },
  },
  split: {
    takeaway: b("Never test a model only on what it learned from.", "ماڈل کا امتحان صرف انہی چیزوں پر نہ لیں جن سے اس نے سیکھا۔"),
    control: { key: "share", min: 0.2, max: 0.8, step: 0.05, label: b("Share of balls used for learning", "سیکھنے کے لیے کتنی گیندیں") },
    from: 0.2, to: 0.8,
    question: b("We have 24 balls. If we give many more of them to the robot for learning, what happens to the balls left for its test?", "ہمارے پاس 24 گیندیں ہیں۔ اگر ہم بہت زیادہ گیندیں سیکھنے کے لیے دے دیں تو امتحان کے لیے بچنے والی گیندوں کا کیا ہوگا؟"),
    choices: { more: b("More are left", "زیادہ بچیں گی"), same: b("The same are left", "اتنی ہی بچیں گی"), less: b("Fewer are left", "کم بچیں گی") },
    measure: (v) => num(metric("split", "share", v, "testing")),
    explain: (v, t) => {
      const learn = metric("split", "share", v, "training"), test = num(metric("split", "share", v, "testing"));
      return test <= 7
        ? t(`${learn} balls to learn from, but only ${test} to test on. Even a full score means little: it could be luck.`, `سیکھنے کے لیے ${learn} گیندیں، مگر امتحان کے لیے صرف ${test}۔ پورے نمبر بھی آئیں تو یقین نہیں: یہ قسمت ہو سکتی ہے۔`)
        : test >= 15
          ? t(`${test} balls for the test is a strong check, but the robot had only ${learn} to learn from. With harder balls it would struggle.`, `امتحان کے لیے ${test} گیندیں اچھی جانچ ہے، مگر روبوٹ کے پاس سیکھنے کو صرف ${learn} تھیں۔ مشکل گیندوں پر وہ اٹک جائے گا۔`)
          : t(`${learn} to learn from and ${test} to test on. This is a fair share for both jobs.`, `سیکھنے کے لیے ${learn} اور امتحان کے لیے ${test}۔ دونوں کاموں کے لیے یہ مناسب تقسیم ہے۔`);
    },
  },
  clusters: {
    takeaway: b("Without labels, a computer can still find what belongs together.", "نام بتائے بغیر بھی کمپیوٹر ملتی جلتی چیزیں اکٹھی کر سکتا ہے۔"),
    control: { key: "groups", min: 2, max: 5, step: 1, label: b("Number of groups", "گروہوں کی تعداد") },
    from: 2, to: 4,
    question: b("The same books are in 2 groups. If we ask for 4 groups, how big will the biggest group be?", "یہی کتابیں 2 گروہوں میں ہیں۔ اگر ہم 4 گروہ مانگیں تو سب سے بڑا گروہ کتنا ہوگا؟"),
    choices: { more: b("Bigger", "اور بڑا"), same: b("The same", "اتنا ہی"), less: b("Smaller", "چھوٹا") },
    measure: (v) => Math.max(...calculateScene("clusters", settings("clusters", "groups", v)).metrics.map((m) => Number(String(m.value).split(": ")[1]))),
    explain: (v, t) => {
      const sizes = calculateScene("clusters", settings("clusters", "groups", v)).metrics.map((m) => String(m.value).split(": ")[1]).join(", ");
      return t(`${v} groups, with ${sizes} books in them. No book was added or removed and nobody gave the computer any names. You chose how many groups; it chose which books sit together.`, `${v} گروہ، جن میں ${sizes} کتابیں ہیں۔ کوئی کتاب بڑھی یا گھٹی نہیں، اور کسی نے کمپیوٹر کو نام نہیں بتائے۔ کتنے گروہ ہوں یہ آپ نے چنا؛ کون سی کتابیں ساتھ ہوں یہ اس نے چنا۔`);
    },
  },
  accuracy: {
    takeaway: b("A good percentage can hide a bad mistake.", "اچھا فیصد بھی بری غلطی چھپا سکتا ہے۔"),
    control: { key: "threshold", min: 0.2, max: 1, step: 0.2, label: b("How sure the model must be to say damaged", "خراب کہنے کے لیے ماڈل کو کتنا یقین چاہیے") },
    from: 0.6, to: 1,
    question: b("If the model must be completely sure before it calls a fruit damaged, how many bad fruits will slip past it?", "اگر ماڈل پھل کو صرف تب خراب کہے جب اسے پورا یقین ہو، تو کتنے خراب پھل اس سے چھوٹ جائیں گے؟"),
    choices: { more: b("More will slip past", "زیادہ چھوٹیں گے"), same: b("The same", "اتنے ہی"), less: b("Fewer will slip past", "کم چھوٹیں گے") },
    measure: (v) => num(metric("accuracy", "threshold", v, "falseNegative")),
    explain: (v, t) => {
      const acc = metric("accuracy", "threshold", v, "accuracy"), missed = metric("accuracy", "threshold", v, "falseNegative"), alarms = metric("accuracy", "threshold", v, "falsePositive");
      return t(`Accuracy is ${acc}. Bad fruits it missed: ${missed}. Good fruits it wrongly called bad: ${alarms}. One percentage cannot tell you which of these two mistakes is happening.`, `درستی ${acc} ہے۔ خراب پھل جو چھوٹ گئے: ${missed}۔ اچھے پھل جنہیں غلطی سے خراب کہا: ${alarms}۔ صرف فیصد دیکھ کر پتا نہیں چلتا کہ ان دو میں سے کون سی غلطی ہو رہی ہے۔`);
    },
  },
  matrix: {
    takeaway: b("Catching more bad ones usually means more false alarms.", "زیادہ خراب پکڑنے کا مطلب عموماً زیادہ جھوٹے الارم ہوتا ہے۔"),
    control: { key: "threshold", min: 0, max: 1, step: 0.2, label: b("How sure the model must be to say damaged", "خراب کہنے کے لیے ماڈل کو کتنا یقین چاہیے") },
    from: 0.6, to: 0.2,
    question: b("Now we make the model jumpy: a small doubt is enough to call a fruit damaged. What happens to false alarms?", "اب ہم ماڈل کو وہمی بناتے ہیں: ذرا سا شک ہو تو پھل کو خراب کہہ دے۔ جھوٹے الارم کا کیا ہوگا؟"),
    choices: { more: b("More false alarms", "زیادہ جھوٹے الارم"), same: b("The same", "اتنے ہی"), less: b("Fewer false alarms", "کم جھوٹے الارم") },
    measure: (v) => num(metric("matrix", "threshold", v, "falsePositive")),
    explain: (v, t) => {
      const fp = num(metric("matrix", "threshold", v, "falsePositive")), fn = num(metric("matrix", "threshold", v, "falseNegative"));
      return fp > fn
        ? t(`False alarms: ${fp}. Missed: ${fn}. The model is jumpy. It catches bad fruit, and throws good fruit away with it.`, `جھوٹے الارم: ${fp}۔ چھوٹے ہوئے: ${fn}۔ ماڈل وہمی ہے۔ خراب پھل پکڑتا ہے، مگر ساتھ اچھے پھل بھی پھینک دیتا ہے۔`)
        : fn > fp
          ? t(`False alarms: ${fp}. Missed: ${fn}. The model is too relaxed. Bad fruit is reaching the shop.`, `جھوٹے الارم: ${fp}۔ چھوٹے ہوئے: ${fn}۔ ماڈل زیادہ بے فکر ہے۔ خراب پھل دکان تک پہنچ رہے ہیں۔`)
          : t(`False alarms: ${fp}. Missed: ${fn}. The two mistakes are balanced here.`, `جھوٹے الارم: ${fp}۔ چھوٹے ہوئے: ${fn}۔ یہاں دونوں غلطیاں برابر ہیں۔`);
    },
  },
  complexity: {
    takeaway: b("Memorising is not learning.", "رٹا لگانا سیکھنا نہیں ہے۔"),
    control: { key: "neighbours", min: 1, max: 17, step: 2, label: b("How many old examples it looks at", "وہ کتنی پرانی مثالیں دیکھتا ہے") },
    from: 3, to: 1,
    question: b("This model decides how much to water a plant. If it copies only the single closest old example, how will it do on new plants?", "یہ ماڈل طے کرتا ہے کہ پودے کو کتنا پانی دینا ہے۔ اگر یہ صرف ایک سب سے قریبی پرانی مثال کی نقل کرے تو نئے پودوں پر کیسا کرے گا؟"),
    choices: { more: b("More mistakes", "زیادہ غلطیاں"), same: b("The same", "اتنی ہی"), less: b("Fewer mistakes", "کم غلطیاں") },
    measure: (v) => num(metric("complexity", "neighbours", v, "validationError")),
    explain: (v, t) =>
      v === 1
        ? t("It looks at 1 example. On plants it has seen, its mistake is zero. On new plants it is much worse. It memorised instead of learning: this is overfitting.", "یہ 1 مثال دیکھتا ہے۔ دیکھے ہوئے پودوں پر غلطی صفر ہے۔ نئے پودوں پر یہ کہیں برا ہے۔ اس نے سیکھنے کے بجائے رٹا لگایا: اسے اوور فٹنگ کہتے ہیں۔")
        : v <= 5
          ? t(`It looks at ${v} examples. It is not perfect on old plants, but it does well on new ones. This is a good balance.`, `یہ ${v} مثالیں دیکھتا ہے۔ پرانے پودوں پر کامل نہیں، مگر نئے پودوں پر اچھا ہے۔ یہ اچھا توازن ہے۔`)
          : t(`It looks at ${v} examples, including plants that are nothing like this one. Its answers blur together and it is wrong on old and new plants: this is underfitting.`, `یہ ${v} مثالیں دیکھتا ہے، وہ پودے بھی جو اس جیسے بالکل نہیں۔ اس کے جواب گڈمڈ ہو جاتے ہیں اور یہ پرانے اور نئے دونوں پر غلط ہے: اسے انڈر فٹنگ کہتے ہیں۔`),
  },
};

const count = (tiles: Tile[], state: Tile) => tiles.filter((tile) => tile === state).length;
const fill = (size: number, state: (index: number) => Tile): Tile[] => Array.from({ length: size }, (_, index) => state(index));

// 1.1: fruits of size 1-20, big ones are above 10. The model puts its line halfway between the examples it has seen.
const fruitExamples = [1, 12, 20, 5, 17, 7, 15, 10, 11, 3];
function fruitTiles(shown: number) {
  const seen = fruitExamples.slice(0, shown);
  const line = (Math.max(...seen.filter((n) => n <= 10)) + Math.min(...seen.filter((n) => n > 10))) / 2;
  return fill(20, (i) => ((i + 1 > line) === (i + 1 > 10) ? "good" : "bad"));
}
const spamTiles = (disguised: number) => fill(12, (i) => (i < 12 - disguised ? "good" : "bad"));
const songs = [0, 1, 0, 2, 4, 1, 0, 3, 2, 5, 6, 4, 7, 3, 1, 8, 9, 6, 2, 10];
const songTiles = (asked: number) => fill(20, (i) => (i >= asked ? "off" : songs.indexOf(songs[i]) === i ? "good" : "off"));
const stopTiles = (days: number) => fill(12, (i) => (i < [0, 4, 6, 8, 9, 10, 11, 12][days] ? "good" : "off"));
const labelTiles = (wrong: number) => fill(20, (i) => (i < 20 - wrong ? "good" : "bad"));
const nightTiles = (seen: number) => fill(10, (i) => (i < seen ? "good" : "bad"));

const tileLessons: Record<string, Lesson> = {
  "1.1": {
    control: { key: "examples", min: 2, max: 10, step: 1, label: b("Examples the computer has seen", "کمپیوٹر نے کتنی مثالیں دیکھیں") },
    from: 2, to: 10,
    question: b("Why does AI need examples? If we show it 10 fruits in place of 2, how many will it sort correctly?", "اے آئی کو مثالیں کیوں چاہییں؟ اگر 2 کی جگہ 10 پھل دکھائیں تو یہ کتنے صحیح پہچانے گا؟"),
    choices: { more: b("More", "زیادہ"), same: b("The same", "اتنے ہی"), less: b("Fewer", "کم") },
    takeaway: b("AI finds its rule from examples.", "اے آئی اپنا اصول مثالوں سے بناتا ہے۔"),
    tiles: fruitTiles,
    measure: (v) => count(fruitTiles(v), "good"),
    explain: (v, t) => { const n = count(fruitTiles(v), "good"); return t(`After ${v} examples it sorts ${n} of 20 fruits correctly. It puts its line between the small and big fruits it has seen, so better examples move the line to a better place.`, `${v} مثالوں کے بعد یہ 20 میں سے ${n} پھل صحیح پہچانتا ہے۔ یہ اپنی لکیر دیکھے ہوئے چھوٹے اور بڑے پھلوں کے بیچ رکھتا ہے، اس لیے بہتر مثالیں لکیر کو بہتر جگہ لے جاتی ہیں۔`); },
  },
  "1.2": {
    control: { key: "disguised", min: 0, max: 12, step: 1, label: b("Spam messages written a new way", "نئے طریقے سے لکھے گئے فضول پیغام") },
    from: 0, to: 8,
    question: b("A normal program blocks the words FREE PRIZE. If spammers start writing FR33 PR1ZE, how many will it catch?", "ایک عام پروگرام FREE PRIZE لکھا ہو تو روک دیتا ہے۔ اگر بھیجنے والے FR33 PR1ZE لکھنے لگیں تو یہ کتنے پکڑے گا؟"),
    choices: { more: b("More", "زیادہ"), same: b("The same", "اتنے ہی"), less: b("Fewer", "کم") },
    takeaway: b("A program follows the rule it was given. AI learns the rule.", "پروگرام دیے ہوئے اصول پر چلتا ہے۔ اے آئی اصول خود سیکھتا ہے۔"),
    tiles: spamTiles,
    measure: (v) => count(spamTiles(v), "good"),
    explain: (v, t) => v === 0
      ? t("All 12 messages use the exact words, so the program catches all 12.", "تمام 12 پیغاموں میں وہی لفظ ہیں، اس لیے پروگرام سب 12 پکڑ لیتا ہے۔")
      : t(`${v} messages are written a new way. The program catches ${12 - v} and misses ${v}, because nobody wrote a rule for them.`, `${v} پیغام نئے طریقے سے لکھے ہیں۔ پروگرام ${12 - v} پکڑتا ہے اور ${v} چھوڑ دیتا ہے، کیونکہ ان کے لیے کسی نے اصول نہیں لکھا۔`),
  },
  "1.3": {
    control: { key: "days", min: 1, max: 7, step: 1, label: b("Days you have used the app", "آپ نے کتنے دن ایپ چلائی") },
    from: 1, to: 7,
    question: b("How does a video app know what you like? After a week of watching, how many of its 12 suggestions will fit you?", "ویڈیو ایپ کو کیسے پتا کہ آپ کو کیا پسند ہے؟ ایک ہفتہ دیکھنے کے بعد اس کی 12 تجویزوں میں سے کتنی آپ کو پسند آئیں گی؟"),
    choices: { more: b("More", "زیادہ"), same: b("The same", "اتنی ہی"), less: b("Fewer", "کم") },
    takeaway: b("What you do becomes the data it learns from.", "آپ جو کرتے ہیں وہی اس کے سیکھنے کا ڈیٹا بنتا ہے۔"),
    tiles: stopTiles,
    measure: (v) => count(stopTiles(v), "good"),
    explain: (v, t) => { const n = count(stopTiles(v), "good"); return t(`In this example, after ${v} day(s) ${n} of 12 suggestions fit you. Every video you finish or skip tells the app a little more.`, `اس مثال میں ${v} دن بعد 12 میں سے ${n} تجویزیں آپ کو پسند آتی ہیں۔ ہر ویڈیو جو آپ پوری دیکھتے یا چھوڑتے ہیں، ایپ کو کچھ اور بتاتی ہے۔`); },
  },
  "2.0": {
    control: { key: "asked", min: 3, max: 20, step: 1, label: b("Classmates you asked", "آپ نے کتنے ہم جماعتوں سے پوچھا") },
    from: 3, to: 20,
    question: b("What is data? You ask 3 classmates their favourite game. If you ask 20, how many different games will you know about?", "ڈیٹا کیا ہے؟ آپ 3 ہم جماعتوں سے ان کا پسندیدہ کھیل پوچھتے ہیں۔ اگر 20 سے پوچھیں تو آپ کو کتنے مختلف کھیل معلوم ہوں گے؟"),
    choices: { more: b("More", "زیادہ"), same: b("The same", "اتنے ہی"), less: b("Fewer", "کم") },
    takeaway: b("Data is what we observe and write down.", "جو ہم دیکھیں اور لکھ لیں، وہ ڈیٹا ہے۔"),
    tiles: songTiles,
    measure: (v) => count(songTiles(v), "good"),
    explain: (v, t) => { const n = count(songTiles(v), "good"); return t(`You asked ${v} classmates and found ${n} different games. A coloured box is an answer you had not heard before.`, `آپ نے ${v} ہم جماعتوں سے پوچھا اور ${n} مختلف کھیل ملے۔ رنگین خانہ وہ جواب ہے جو آپ نے پہلے نہیں سنا تھا۔`); },
  },
  "2.1": {
    control: { key: "side", min: 2, max: 8, step: 1, label: b("Dots along one side of the photo", "تصویر کے ایک طرف کتنے نقطے") },
    from: 4, to: 8,
    question: b("To a computer a photo is numbers. If a photo goes from 4 dots wide to 8 dots wide, how many numbers must it store?", "کمپیوٹر کے لیے تصویر صرف نمبر ہے۔ اگر تصویر 4 نقطوں سے 8 نقطے چوڑی ہو جائے تو اسے کتنے نمبر رکھنے ہوں گے؟"),
    choices: { more: b("More", "زیادہ"), same: b("The same", "اتنے ہی"), less: b("Fewer", "کم") },
    takeaway: b("Pictures, sound and words all become numbers.", "تصویر، آواز اور لفظ سب نمبر بن جاتے ہیں۔"),
    tiles: (v) => fill(v * v, () => "good"),
    measure: (v) => v * v,
    explain: (v, t) => t(`${v} dots across and ${v} dots down is ${v} × ${v} = ${v * v} numbers. Double the width and height, and the numbers become four times as many.`, `${v} نقطے چوڑائی اور ${v} اونچائی، یعنی ${v} × ${v} = ${v * v} نمبر۔ چوڑائی اور اونچائی دگنی کریں تو نمبر چار گنا ہو جاتے ہیں۔`),
  },
  "2.2": {
    control: { key: "wrong", min: 0, max: 12, step: 1, label: b("Photos someone labelled wrongly", "کتنی تصویروں پر غلط نام لگا") },
    from: 0, to: 8,
    question: b("A model copies the name written on each photo. If someone writes LEMON on 8 mango photos, how many will it get right?", "ایک ماڈل ہر تصویر پر لکھا نام یاد کرتا ہے۔ اگر کوئی آم کی 8 تصویروں پر لیموں لکھ دے تو یہ کتنی صحیح بتائے گا؟"),
    choices: { more: b("More", "زیادہ"), same: b("The same", "اتنی ہی"), less: b("Fewer", "کم") },
    takeaway: b("Wrong labels teach wrong answers.", "غلط نام غلط جواب سکھاتے ہیں۔"),
    tiles: labelTiles,
    measure: (v) => count(labelTiles(v), "good"),
    explain: (v, t) => v === 0
      ? t("Every label is correct, so this memorising model names all 20 photos correctly.", "ہر نام صحیح ہے، اس لیے یہ یاد کرنے والا ماڈل تمام 20 تصویریں صحیح بتاتا ہے۔")
      : t(`${v} labels are wrong, so it gives ${v} wrong answers out of 20. The computer is not being silly. It learned exactly what we told it.`, `${v} نام غلط ہیں، اس لیے یہ 20 میں سے ${v} جواب غلط دیتا ہے۔ کمپیوٹر بے وقوف نہیں۔ اس نے وہی سیکھا جو ہم نے بتایا۔`),
  },
  "2.3": {
    control: { key: "night", min: 0, max: 10, step: 1, label: b("Kinds of night photo in its training", "تربیت میں رات کی کتنی قسم کی تصویریں") },
    from: 0, to: 8,
    question: b("A gate camera learned only from daytime photos. If we add night photos, how many night visitors will it recognise?", "گیٹ کے کیمرے نے صرف دن کی تصویروں سے سیکھا۔ اگر ہم رات کی تصویریں بھی دیں تو یہ رات کو کتنے لوگ پہچانے گا؟"),
    choices: { more: b("More", "زیادہ"), same: b("The same", "اتنے ہی"), less: b("Fewer", "کم") },
    takeaway: b("AI is unfair to whatever its data left out.", "جو ڈیٹا میں نہیں، اے آئی اسی کے ساتھ ناانصافی کرتا ہے۔"),
    tiles: nightTiles,
    measure: (v) => count(nightTiles(v), "good"),
    explain: (v, t) => v === 0
      ? t("It has never seen a night photo, so it fails on all 10 night visitors. Nobody told it to be unfair. The data did.", "اس نے رات کی تصویر کبھی نہیں دیکھی، اس لیے رات کے تمام 10 لوگوں پر ناکام ہے۔ اسے کسی نے ناانصافی نہیں سکھائی۔ ڈیٹا نے سکھائی۔")
      : t(`In this simple model it has seen ${v} of the 10 kinds of night photo, so it recognises ${v} and misses ${10 - v}.`, `اس سادہ ماڈل میں اس نے رات کی 10 میں سے ${v} قسمیں دیکھی ہیں، اس لیے ${v} پہچانتا ہے اور ${10 - v} نہیں۔`),
  },
};
Object.assign(liveLessons, tileLessons);

export function predictionAnswer(kind: string) {
  const lesson = liveLessons[kind];
  const before = lesson.measure(lesson.from), after = lesson.measure(lesson.to);
  return after > before ? "more" : after < before ? "less" : "same";
}
export const sceneFor = (kind: string, value: number) =>
  calculateScene(kind, settings(kind, liveLessons[kind].control.key as Key, value));
export const explainAt = (kind: string, value: number, language: Language) =>
  liveLessons[kind].explain(value, (en, ur) => (language === "ur" ? ur : en));
