type Copy = { en: string; ur: string };
export const meaningSteps: {
  id: string;
  label: Copy;
  title: Copy;
  intro: Copy;
  question: Copy;
  options: { id: string; text: Copy }[];
  answer: string;
  hint: Copy;
  explanation: Copy;
}[] = [
  {
    id: "meaning",
    label: { en: "What is AI?", ur: "اے آئی کیا ہے؟" },
    title: {
      en: "AI is a computer program",
      ur: "اے آئی ایک کمپیوٹر پروگرام ہے",
    },
    intro: {
      en: "AI means artificial intelligence. It helps computers do particular jobs.",
      ur: "اے آئی کا مطلب مصنوعی ذہانت ہے۔ یہ کمپیوٹر کو خاص کام کرنے میں مدد دیتی ہے۔",
    },
    question: {
      en: "Which description fits AI?",
      ur: "اے آئی کے لیے کون سی بات درست ہے؟",
    },
    options: [
      {
        id: "person",
        text: {
          en: "A person living inside a computer",
          ur: "کمپیوٹر کے اندر رہنے والا انسان",
        },
      },
      {
        id: "software",
        text: {
          en: "Software that helps a computer do a job",
          ur: "کمپیوٹر کے کام میں مدد کرنے والا سافٹ ویئر",
        },
      },
    ],
    answer: "software",
    hint: {
      en: "Think of a program, not a person. Try the other answer.",
      ur: "پروگرام کے بارے میں سوچیں، انسان کے بارے میں نہیں۔ دوسرا جواب آزمائیں۔",
    },
    explanation: {
      en: "Yes. AI is software. It is not a person inside the computer.",
      ur: "درست۔ اے آئی سافٹ ویئر ہے، کمپیوٹر کے اندر کوئی انسان نہیں۔",
    },
  },
  {
    id: "job",
    label: { en: "Its job", ur: "اس کا کام" },
    title: {
      en: "AI can help recognise words",
      ur: "اے آئی الفاظ پہچاننے میں مدد دیتی ہے",
    },
    intro: {
      en: "You speak. A tool writes the words it hears.",
      ur: "آپ بولتے ہیں۔ ایک ٹول سنے ہوئے الفاظ لکھ دیتا ہے۔",
    },
    question: {
      en: "What is the AI helping with here?",
      ur: "یہاں اے آئی کس کام میں مدد کر رہی ہے؟",
    },
    options: [
      {
        id: "words",
        text: {
          en: "Recognising the spoken words",
          ur: "بولے گئے الفاظ پہچاننا",
        },
      },
      {
        id: "everything",
        text: {
          en: "Understanding everything like a person",
          ur: "انسان کی طرح ہر بات سمجھنا",
        },
      },
    ],
    answer: "words",
    hint: {
      en: "Focus on this one job: turning speech into words. Try again.",
      ur: "صرف اس کام کو دیکھیں: بولی ہوئی بات کو الفاظ میں لکھنا۔ دوبارہ آزمائیں۔",
    },
    explanation: {
      en: "Right. Recognising speech is one particular job. That does not mean the tool understands everything.",
      ur: "درست۔ بولے ہوئے الفاظ پہچاننا ایک خاص کام ہے۔ اس کا مطلب ہر بات سمجھنا نہیں۔",
    },
  },
  {
    id: "check",
    label: { en: "Check it", ur: "جانچیں" },
    title: {
      en: "An AI answer can be wrong",
      ur: "اے آئی کا جواب غلط ہو سکتا ہے",
    },
    intro: {
      en: "A fast answer is not always a correct answer.",
      ur: "جلدی ملنے والا جواب ہمیشہ درست نہیں ہوتا۔",
    },
    question: {
      en: "What should you do before using an AI answer?",
      ur: "اے آئی کا جواب استعمال کرنے سے پہلے کیا کریں؟",
    },
    options: [
      {
        id: "trust",
        text: { en: "Believe it without checking", ur: "بغیر جانچے مان لیں" },
      },
      {
        id: "verify",
        text: {
          en: "Check it with a trusted source",
          ur: "معتبر ذریعے سے جانچیں",
        },
      },
    ],
    answer: "verify",
    hint: {
      en: "AI can make mistakes. Choose the action that checks the answer.",
      ur: "اے آئی غلطی کر سکتی ہے۔ وہ کام چنیں جس سے جواب کی جانچ ہو۔",
    },
    explanation: {
      en: "Exactly. Compare with the original recording, picture, school notice or another trusted source.",
      ur: "درست۔ اصل ریکارڈنگ، تصویر، اسکول کی اطلاع یا کسی دوسرے معتبر ذریعے سے موازنہ کریں۔",
    },
  },
];
