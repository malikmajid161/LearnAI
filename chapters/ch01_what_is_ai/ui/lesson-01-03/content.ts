import type { LocalText } from "./recommendation";
export const copy = {
  title: { en: "AI in everyday life", ur: "روزمرہ زندگی میں اے آئی" },
  intro: {
    en: "A photo found. A word typed. A video suggested. Let's look at the small jobs AI does around us.",
    ur: "تصویر ڈھونڈنا، بولے ہوئے الفاظ لکھنا، ویڈیو تجویز کرنا۔ آئیں دیکھیں اے آئی ہمارے آس پاس کون سے چھوٹے کام کرتی ہے۔",
  },
  story: {
    en: "Why did my phone suggest this?",
    ur: "فون نے یہ ویڈیو کیوں دکھائی؟",
  },
  storyBody: {
    en: "Sana watched two cricket videos. Her app suggests another sports video. It uses her past choices to guess what she might enjoy next. It does not know what she is thinking.",
    ur: "ثنا نے کرکٹ کی دو ویڈیوز دیکھیں۔ ایپ نے کھیل کی ایک اور ویڈیو تجویز کی۔ یہ پچھلی پسند سے اگلی پسند کا اندازہ لگاتی ہے۔ اسے ثنا کے خیالات معلوم نہیں ہیں۔",
  },
  input: { en: "What goes in?", ur: "کون سی معلومات ملتی ہیں؟" },
  pattern: { en: "What does AI look for?", ur: "اے آئی کیا پہچانتی ہے؟" },
  output: { en: "What comes out?", ur: "کیا نتیجہ نکلتا ہے؟" },
  smallJob: { en: "One tool, one kind of job", ur: "ایک ٹول، ایک طرح کا کام" },
  smallJobBody: {
    en: "A photo-search tool finds pictures. A speech tool guesses words. A recommendation tool suggests things. Being good at one job does not mean a tool can do every job.",
    ur: "تصویر تلاش کرنے والا ٹول تصویریں ڈھونڈتا ہے۔ آواز والا ٹول الفاظ کا اندازہ لگاتا ہے۔ تجویز والا ٹول چیزیں تجویز کرتا ہے۔ ایک کام اچھا کرنے کا مطلب ہر کام کر سکنا نہیں۔",
  },
  limitation: { en: "A suggestion is a guess", ur: "تجویز ایک اندازہ ہے" },
  limitationBody: {
    en: "Sana might have watched cricket for her brother. Today she may want to draw. A history of clicks is only part of the story. Check a suggestion and decide for yourself.",
    ur: "ہو سکتا ہے ثنا نے اپنے بھائی کے لیے کرکٹ دیکھی ہو۔ آج وہ ڈرائنگ کرنا چاہتی ہو۔ پچھلی کلکس پوری بات نہیں بتاتیں۔ تجویز دیکھ کر اپنا فیصلہ کریں۔",
  },
  nextData: {
    en: "Next: where do these examples come from?",
    ur: "اگلا سوال: یہ مثالیں کہاں سے آتی ہیں؟",
  },
  nextDataBody: {
    en: "These tools need information: pictures, sound, words or past choices. We call this data. In Chapter 2, you will explore the different kinds of data.",
    ur: "ان ٹولز کو تصویروں، آواز، الفاظ یا پچھلی پسند جیسی معلومات چاہیے ہوتی ہیں۔ اسے ڈیٹا کہتے ہیں۔ باب ۲ میں آپ ڈیٹا کی مختلف قسمیں جانیں گے۔",
  },
} satisfies Record<string, LocalText>;

export const examples = [
  {
    id: "suggest",
    icon: "spark",
    title: { en: "Video suggestions", ur: "ویڈیو کی تجاویز" },
    input: {
      en: "Videos you watched or liked",
      ur: "آپ کی دیکھی یا پسند کی گئی ویڈیوز",
    },
    pattern: { en: "Topics in your past choices", ur: "پچھلی پسند کے موضوعات" },
    output: {
      en: "A video you might like next",
      ur: "اگلی ویڈیو جو شاید پسند آئے",
    },
    caution: {
      en: "Watching does not always mean liking.",
      ur: "دیکھنے کا مطلب ہمیشہ پسند کرنا نہیں۔",
    },
  },
  {
    id: "photos",
    icon: "photo",
    title: { en: "Photo search", ur: "تصویر کی تلاش" },
    input: {
      en: "A photo and a search word, such as cat",
      ur: "تصویر اور تلاش کا لفظ، مثلاً بلی",
    },
    pattern: {
      en: "Visual patterns learned from pictures",
      ur: "تصویروں سے سیکھی ہوئی پہچان",
    },
    output: {
      en: "Photos that may contain a cat",
      ur: "تصویریں جن میں شاید بلی ہو",
    },
    caution: {
      en: "A blurry picture can confuse the model.",
      ur: "دھندلی تصویر ماڈل کو الجھا سکتی ہے۔",
    },
  },
  {
    id: "speech",
    icon: "voice",
    title: { en: "Voice typing", ur: "بول کر لکھنا" },
    input: { en: "A recording of your voice", ur: "آپ کی آواز کی ریکارڈنگ" },
    pattern: {
      en: "Sound patterns learned from speech",
      ur: "بول چال سے سیکھی ہوئی آوازوں کی پہچان",
    },
    output: {
      en: "A guess of the words you said",
      ur: "آپ کے بولے ہوئے الفاظ کا اندازہ",
    },
    caution: {
      en: "Noise or unfamiliar speech can cause mistakes.",
      ur: "شور یا غیر مانوس بول چال سے غلطیاں ہو سکتی ہیں۔",
    },
  },
] as const;

export const questions = [
  {
    prompt: {
      en: "An app suggests a drawing video after Sana watches art videos. What is it using?",
      ur: "ثنا آرٹ کی ویڈیوز دیکھتی ہے تو ایپ ڈرائنگ کی ویڈیو تجویز کرتی ہے۔ وہ کیا استعمال کر رہی ہے؟",
    },
    options: [
      { en: "Patterns in her past choices", ur: "اس کی پچھلی پسند کے نمونے" },
      { en: "Her private thoughts", ur: "اس کے ذہن کے خیالات" },
      { en: "The phone's battery level", ur: "فون کی بیٹری" },
    ],
    answer: 0,
    why: {
      en: "A recommender uses available information, such as past choices, to estimate interest.",
      ur: "تجویز دینے والا نظام پچھلی پسند جیسی دستیاب معلومات سے دلچسپی کا اندازہ لگاتا ہے۔",
    },
  },
  {
    prompt: {
      en: "Which information does a voice-typing tool need?",
      ur: "بول کر لکھنے والے ٹول کو کون سی معلومات چاہیے؟",
    },
    options: [
      { en: "A list of videos", ur: "ویڈیوز کی فہرست" },
      { en: "A recording of speech", ur: "بولنے کی ریکارڈنگ" },
      { en: "Only the time of day", ur: "صرف دن کا وقت" },
    ],
    answer: 1,
    why: {
      en: "The tool uses sound as its input and guesses the spoken words.",
      ur: "ٹول آواز لے کر بولے ہوئے الفاظ کا اندازہ لگاتا ہے۔",
    },
  },
  {
    prompt: {
      en: "A model finds cats in photos. Can we assume it can also recognise spoken words?",
      ur: "ماڈل تصویروں میں بلی ڈھونڈتا ہے۔ کیا ہم مان لیں کہ وہ بولے ہوئے الفاظ بھی پہچان سکتا ہے؟",
    },
    options: [
      {
        en: "Yes, all AI tools do every job",
        ur: "ہاں، ہر اے آئی ٹول ہر کام کرتا ہے",
      },
      { en: "Yes, if the photo is clear", ur: "ہاں، اگر تصویر صاف ہو" },
      {
        en: "No, it was made for a different job",
        ur: "نہیں، اسے الگ کام کے لیے بنایا گیا ہے",
      },
    ],
    answer: 2,
    why: {
      en: "A tool's skill depends on its task and the examples it learned from.",
      ur: "ٹول کی صلاحیت اس کے کام اور سیکھنے کی مثالوں پر منحصر ہے۔",
    },
  },
  {
    prompt: {
      en: "Sana gets a sports suggestion, but wants to paint today. What should she do?",
      ur: "ثنا کو کھیل کی تجویز ملی، مگر آج وہ پینٹنگ چاہتی ہے۔ اسے کیا کرنا چاہیے؟",
    },
    options: [
      { en: "Always follow the suggestion", ur: "ہمیشہ تجویز مانے" },
      {
        en: "Choose for herself; the suggestion can be wrong",
        ur: "خود چنے؛ تجویز غلط بھی ہو سکتی ہے",
      },
      {
        en: "Assume AI knows her thoughts",
        ur: "مان لے کہ اے آئی اس کے خیالات جانتی ہے",
      },
    ],
    answer: 1,
    why: {
      en: "A model sees limited information. A recommendation is help with a choice, not a command.",
      ur: "ماڈل کے پاس محدود معلومات ہوتی ہیں۔ تجویز چننے میں مدد ہے، حکم نہیں۔",
    },
  },
] as const;
