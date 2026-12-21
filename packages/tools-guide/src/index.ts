// AI Applications and Tools Guide: bilingual content and scoring, no UI or network. Owner: Majid.
type Text = { en: string; ur: string };
const x = (en: string, ur: string): Text => ({ en, ur });

export interface ToolFamily {
  id: string;
  name: Text;
  summary: Text;
  examples: string;
  steps: Text[];
  failure: Text;
  check: Text;
  lesson: string;
}

export interface Scenario {
  id: string;
  problem: Text;
  answer: string;
  why: Text;
}

export const toolFamilies: readonly ToolFamily[] = [
  {
    id: "vision",
    name: x("Image recognition", "تصویر کی پہچان"),
    summary: x("Decides what is in a picture.", "بتاتا ہے کہ تصویر میں کیا ہے۔"),
    examples: "Google Lens, Plantix",
    steps: [
      x("A photo becomes a grid of numbers, one set per pixel.", "تصویر اعداد کا جال بن جاتی ہے، ہر pixel کے اپنے اعداد۔"),
      x("A convolutional network slides small filters over the grid to find edges, then shapes, then parts.", "Convolutional network جال پر چھوٹے filters چلا کر پہلے کنارے، پھر شکلیں، پھر حصے ڈھونڈتا ہے۔"),
      x("The last layer gives a score for every label. The highest score is the answer.", "آخری تہہ ہر لیبل کو نمبر دیتی ہے۔ سب سے زیادہ نمبر والا لیبل جواب ہے۔"),
    ],
    failure: x("A leaf photographed at night can get the wrong disease name if all training photos were taken in daylight.", "اگر سب تربیتی تصویریں دن کی تھیں تو رات کو لی گئی پتے کی تصویر پر بیماری کا نام غلط آ سکتا ہے۔"),
    check: x("Try a second photo in better light and ask someone who knows the subject.", "بہتر روشنی میں دوسری تصویر لیں اور کسی جاننے والے سے پوچھیں۔"),
    lesson: "3.1",
  },
  {
    id: "speech",
    name: x("Speech to text", "آواز سے تحریر"),
    summary: x("Turns spoken words into written words.", "بولے ہوئے الفاظ کو لکھے ہوئے الفاظ میں بدلتا ہے۔"),
    examples: "Gboard voice typing, Whisper",
    steps: [
      x("Sound is cut into very short slices and each slice becomes frequency measurements.", "آواز کو بہت چھوٹے ٹکڑوں میں کاٹا جاتا ہے اور ہر ٹکڑا frequency کی پیمائش بن جاتا ہے۔"),
      x("A neural network maps the measurements to likely sounds and word pieces.", "Neural network ان پیمائشوں کو ممکنہ آوازوں اور لفظ کے ٹکڑوں سے جوڑتا ہے۔"),
      x("It picks the word sequence that fits both the audio and the language.", "پھر وہ الفاظ کی ایسی ترتیب چنتا ہے جو آواز اور زبان دونوں سے میل کھائے۔"),
    ],
    failure: x("Names and regional accents that were rare in training are often written wrong.", "جو نام اور علاقائی لہجے تربیت میں کم تھے وہ اکثر غلط لکھے جاتے ہیں۔"),
    check: x("Read the text before you send it, especially names and numbers.", "بھیجنے سے پہلے تحریر پڑھیں، خاص طور پر نام اور اعداد۔"),
    lesson: "2.3",
  },
  {
    id: "translation",
    name: x("Machine translation", "مشینی ترجمہ"),
    summary: x("Rewrites text from one language in another.", "ایک زبان کی تحریر کو دوسری زبان میں لکھتا ہے۔"),
    examples: "Google Translate",
    steps: [
      x("The sentence is split into tokens: words or parts of words.", "جملہ tokens میں بٹتا ہے، یعنی الفاظ یا الفاظ کے حصے۔"),
      x("An encoder builds numbers for each token that depend on the words around it.", "Encoder ہر token کے لیے اعداد بناتا ہے جو آس پاس کے الفاظ پر منحصر ہیں۔"),
      x("A decoder writes the new sentence one token at a time, looking back at the original.", "Decoder اصل جملے کو دیکھتے ہوئے نیا جملہ ایک ایک token لکھتا ہے۔"),
    ],
    failure: x("Idioms are often translated word by word and lose their meaning.", "محاوروں کا اکثر لفظی ترجمہ ہوتا ہے اور مطلب کھو جاتا ہے۔"),
    check: x("Translate the result back, and ask a speaker for anything important.", "نتیجے کا واپس ترجمہ کریں، اور اہم بات کسی بولنے والے سے پوچھیں۔"),
    lesson: "3.2",
  },
  {
    id: "recommendation",
    name: x("Recommendations", "تجاویز"),
    summary: x("Guesses what you may want to see next.", "اندازہ لگاتا ہے کہ آپ آگے کیا دیکھنا چاہیں گے۔"),
    examples: "YouTube, Daraz",
    steps: [
      x("Every watch, click or purchase is recorded as data.", "ہر ویڈیو، click یا خریداری data کے طور پر درج ہوتی ہے۔"),
      x("People with similar histories and items chosen together end up close to each other.", "ملتی جلتی پسند والے لوگ اور ساتھ چنی گئی چیزیں ایک دوسرے کے قریب آ جاتی ہیں۔"),
      x("The model ranks items you have not seen by how likely you are to choose them.", "ماڈل ان دیکھی چیزوں کو اس حساب سے ترتیب دیتا ہے کہ آپ کے چننے کا امکان کتنا ہے۔"),
    ],
    failure: x("It can keep showing one kind of content and hide everything else.", "یہ ایک ہی قسم کا مواد دکھاتا رہ سکتا ہے اور باقی سب چھپا سکتا ہے۔"),
    check: x("Search for a topic yourself instead of only following the suggestions.", "صرف تجاویز کے پیچھے چلنے کے بجائے خود بھی موضوع تلاش کریں۔"),
    lesson: "3.3",
  },
  {
    id: "language-model",
    name: x("Chat assistants", "چیٹ اسسٹنٹ"),
    summary: x("Writes replies to questions and instructions.", "سوالوں اور ہدایات کے جواب لکھتا ہے۔"),
    examples: "ChatGPT, Gemini",
    steps: [
      x("A large language model is trained to predict the next token in huge amounts of text.", "Large language model کو بہت زیادہ تحریر میں اگلا token بتانا سکھایا جاتا ہے۔"),
      x("It is trained further on examples of helpful answers.", "پھر اسے اچھے جوابوں کی مثالوں پر مزید ٹرین کیا جاتا ہے۔"),
      x("When you ask, it builds the reply token by token from probabilities. It does not look up whether the reply is true.", "جب آپ پوچھتے ہیں تو یہ احتمال سے ایک ایک token جواب بناتا ہے۔ یہ خود نہیں جانچتا کہ جواب سچ ہے یا نہیں۔"),
    ],
    failure: x("It can invent a book, a date or a formula and state it confidently.", "یہ کوئی کتاب، تاریخ یا فارمولا گھڑ کر پورے اعتماد سے بتا سکتا ہے۔"),
    check: x("Check facts in your textbook or another trusted source. Never share your password or private details.", "حقائق اپنی کتاب یا کسی معتبر ذریعے سے ملائیں۔ اپنا password یا نجی معلومات کبھی نہ دیں۔"),
    lesson: "4.2",
  },
  {
    id: "image-generation",
    name: x("Image generation", "تصویر بنانا"),
    summary: x("Creates a new picture from a written description.", "لکھی ہوئی تفصیل سے نئی تصویر بناتا ہے۔"),
    examples: "Canva AI, DALL·E",
    steps: [
      x("During training, noise is added to real pictures and a model learns to remove it.", "تربیت میں اصلی تصویروں میں شور ملایا جاتا ہے اور ماڈل اسے ہٹانا سیکھتا ہے۔"),
      x("To create a picture, it starts from pure noise.", "تصویر بناتے وقت یہ صرف شور سے شروع کرتا ہے۔"),
      x("Step by step it removes noise in the direction that matches your description.", "قدم بہ قدم یہ آپ کی تفصیل کے مطابق شور ہٹاتا جاتا ہے۔"),
    ],
    failure: x("Hands, written words and real places often come out wrong, and a picture can look real when it is not.", "ہاتھ، لکھے ہوئے الفاظ اور اصلی جگہیں اکثر غلط بنتی ہیں، اور نقلی تصویر اصلی لگ سکتی ہے۔"),
    check: x("Say that the picture is AI-made when you share it. Do not make pictures of real people without permission.", "تصویر share کرتے وقت بتائیں کہ یہ AI نے بنائی ہے۔ اجازت کے بغیر اصلی لوگوں کی تصویریں نہ بنائیں۔"),
    lesson: "2.1",
  },
];

export const scenarios: readonly Scenario[] = [
  { id: "crop", problem: x("A farmer wants to know which disease has put spots on a wheat leaf.", "ایک کسان جاننا چاہتا ہے کہ گندم کے پتے پر دھبے کس بیماری سے ہیں۔"), answer: "vision", why: x("The input is a photo and the output is a label.", "Input تصویر ہے اور output ایک لیبل۔") },
  { id: "dictate", problem: x("A student with a broken arm needs to write an essay.", "ایک طالب علم کا بازو ٹوٹا ہے اور اسے مضمون لکھنا ہے۔"), answer: "speech", why: x("They can speak the words and have them written down.", "وہ الفاظ بول سکتا ہے اور وہ لکھے جا سکتے ہیں۔") },
  { id: "manual", problem: x("A water pump manual is in Chinese, but the mechanic reads Urdu.", "پانی کی موٹر کا کتابچہ چینی زبان میں ہے، مگر مستری اردو پڑھتا ہے۔"), answer: "translation", why: x("The meaning stays the same and only the language changes.", "مطلب وہی رہتا ہے، صرف زبان بدلتی ہے۔") },
  { id: "library", problem: x("A school library wants to suggest the next book to each reader.", "اسکول کی لائبریری ہر پڑھنے والے کو اگلی کتاب تجویز کرنا چاہتی ہے۔"), answer: "recommendation", why: x("Past choices are used to rank what to show next.", "پچھلی پسند سے طے ہوتا ہے کہ آگے کیا دکھایا جائے۔") },
  { id: "explain", problem: x("A student wants photosynthesis explained again in simpler words.", "ایک طالب علم چاہتا ہے کہ photosynthesis آسان الفاظ میں دوبارہ سمجھایا جائے۔"), answer: "language-model", why: x("The task is writing a new explanation from an instruction. The facts still need checking.", "کام ہدایت پر نئی وضاحت لکھنا ہے۔ حقائق پھر بھی جانچنے ہوں گے۔") },
  { id: "poster", problem: x("A class needs an imaginary picture of a city on Mars for a science poster.", "ایک جماعت کو سائنس کے poster کے لیے مریخ پر شہر کی خیالی تصویر چاہیے۔"), answer: "image-generation", why: x("No such photo exists, so the picture must be created.", "ایسی کوئی تصویر موجود نہیں، اس لیے بنانی پڑے گی۔") },
];

/** Count correct choices. Unknown scenario ids and missing answers earn nothing. */
export function scoreScenarios(answers: Readonly<Record<string, string>>) {
  const correct = scenarios.filter((s) => answers[s.id] === s.answer).length;
  return { correct, total: scenarios.length };
}
