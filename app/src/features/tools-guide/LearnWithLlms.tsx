// Guide: how to learn any topic from an AI chat tool (FR-TLG). Owner: Majid.
import { useState } from "react";

type Text = { en: string; ur: string };
const tx = (en: string, ur: string): Text => ({ en, ur });

const tools: { id: string; name: string; url: string; label: string; best: Text; steps: Text[] }[] = [
  { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com", label: "chatgpt.com",
    best: tx("Everyday questions and explanations", "روزمرہ سوالات اور وضاحت"),
    steps: [
      tx("Open chatgpt.com and press Sign up.", "chatgpt.com کھولیں اور Sign up دبائیں۔"),
      tx("Register with Google or an email, then verify the email.", "گوگل یا ای میل سے رجسٹر کریں، پھر ای میل ویریفائی کریں۔"),
      tx("Enter your name and your real age. Under 18 needs a parent's permission.", "نام اور اپنی اصل عمر لکھیں۔ 18 سے کم عمر کے لیے والدین کی اجازت چاہیے۔"),
    ] },
  { id: "gemini", name: "Gemini", url: "https://gemini.google.com", label: "gemini.google.com",
    best: tx("Questions with a picture or a file, and Google-connected work", "تصویر یا فائل والے سوالات اور گوگل سے جڑا کام"),
    steps: [
      tx("Open gemini.google.com.", "gemini.google.com کھولیں۔"),
      tx("Press Sign in and use your own Google account.", "Sign in دبائیں اور اپنا گوگل اکاؤنٹ استعمال کریں۔"),
      tx("Type your question in the box at the bottom.", "نیچے والے خانے میں اپنا سوال لکھیں۔"),
    ] },
  { id: "claude", name: "Claude", url: "https://claude.ai", label: "claude.ai",
    best: tx("Long answers, writing and code", "لمبے جوابات، لکھائی اور کوڈ"),
    steps: [
      tx("Open claude.ai and press Continue with Google, or use an email.", "claude.ai کھولیں اور Continue with Google دبائیں، یا ای میل استعمال کریں۔"),
      tx("Type the code that arrives in your email.", "ای میل میں آنے والا کوڈ لکھیں۔"),
      tx("Claude personal accounts are for 18 and over. Students: use it with a teacher or parent.", "Claude کے ذاتی اکاؤنٹ 18 سال یا زیادہ عمر کے لیے ہیں۔ طلبہ: استاد یا والدین کے ساتھ استعمال کریں۔"),
    ] },
  { id: "groq", name: "Groq", url: "https://console.groq.com/playground", label: "console.groq.com",
    best: tx("Very fast answers and trying different models", "بہت تیز جوابات اور مختلف ماڈل آزمانا"),
    steps: [
      tx("Open console.groq.com and press Sign up (Google, GitHub or email).", "console.groq.com کھولیں اور Sign up دبائیں (گوگل، گِٹ ہب یا ای میل)۔"),
      tx("Verify your email if it asks.", "اگر کہے تو ای میل ویریفائی کریں۔"),
      tx("Open Playground, choose a model and start typing. You need an API key only later, when you build an app.", "Playground کھولیں، ماڈل چنیں اور لکھنا شروع کریں۔ API key کی ضرورت بعد میں ایپ بناتے وقت پڑتی ہے۔"),
    ] },
];

const method: { title: Text; prompt: Text }[] = [
  { title: tx("1. Explain it", "1. سمجھائیں"),
    prompt: tx("I am a Class 9 student. Explain photosynthesis in simple words in 5 lines, with one everyday example.", "میں نویں جماعت کا طالب علم ہوں۔ فوٹو سنتھیسس کو آسان الفاظ میں 5 سطروں میں سمجھائیں، ایک روزمرہ مثال کے ساتھ۔") },
  { title: tx("2. Break it down", "2. ٹکڑوں میں توڑیں"),
    prompt: tx("Now break it into 5 small steps, one line each.", "اب اسے 5 چھوٹے مراحل میں توڑیں، ہر ایک ایک سطر کا۔") },
  { title: tx("3. Test me", "3. میرا امتحان لیں"),
    prompt: tx("Ask me 5 questions, one at a time. After each answer tell me if I am right or wrong, and why.", "مجھ سے 5 سوال پوچھیں، ایک وقت میں ایک۔ ہر جواب کے بعد بتائیں کہ صحیح ہے یا غلط، اور کیوں۔") },
  { title: tx("4. Find my weak spots", "4. میری کمزوری ڈھونڈیں"),
    prompt: tx("Look at my mistakes and tell me which part I am weak in. Give me one more example for that part.", "میری غلطیاں دیکھیں اور بتائیں کہ میں کس حصے میں کمزور ہوں۔ اس حصے کی ایک اور مثال دیں۔") },
  { title: tx("5. Say it back", "5. اپنے الفاظ میں سنائیں"),
    prompt: tx("Now I will explain it in my own words. Catch my mistakes: …", "اب میں اسے اپنے الفاظ میں سمجھاتا ہوں۔ میری غلطیاں پکڑیں: …") },
];

const extras: Text[] = [
  tx("Explain it as a short story.", "اسے ایک مختصر کہانی کی طرح سمجھائیں۔"),
  tx("Make a table: thing and what it does.", "ایک جدول بنائیں: چیز اور اس کا کام۔"),
  tx("Make a small quiz and put the answers at the end.", "ایک چھوٹا کوئز بنائیں اور جوابات آخر میں دیں۔"),
  tx("Explain it as if I am 10 years old.", "ایسے سمجھائیں جیسے میں 10 سال کا ہوں۔"),
  tx("What is missing or wrong in my answer? (paste your own answer)", "میرے جواب میں کیا کمی یا غلطی ہے؟ (اپنا جواب پیسٹ کریں)"),
];

const rules: Text[] = [
  tx("Never write your name, school, phone number or photo.", "اپنا نام، اسکول، فون نمبر یا تصویر کبھی نہ لکھیں۔"),
  tx("Check the answer against a book, a teacher or a second tool. AI can be wrong.", "جواب کو کتاب، استاد یا دوسرے ٹول سے جانچیں۔ اے آئی غلط بھی ہو سکتا ہے۔"),
  tx("Use it to understand, not to copy homework.", "سمجھنے کے لیے استعمال کریں، ہوم ورک کاپی کرنے کے لیے نہیں۔"),
  tx("If you do not understand, ask again in the same chat.", "سمجھ نہ آئے تو اسی چیٹ میں دوبارہ پوچھیں۔"),
];

export function LearnWithLlms({ lang }: { lang: "en" | "ur" }) {
  const t = (value: Text) => value[lang];
  const [copied, setCopied] = useState("");
  async function copy(id: string, text: string) {
    try { await navigator.clipboard.writeText(text); setCopied(id); window.setTimeout(() => setCopied(""), 1500); }
    catch { setCopied(""); }
  }
  const Prompt = ({ id, text }: { id: string; text: string }) => (
    <div className="llm-prompt">
      <blockquote><bdi>{text}</bdi></blockquote>
      <button type="button" onClick={() => void copy(id, text)}>{copied === id ? (lang === "ur" ? "✓ کاپی ہو گیا" : "✓ Copied") : (lang === "ur" ? "کاپی کریں" : "Copy")}</button>
    </div>
  );
  return (
    <section className="llm-guide" aria-labelledby="llm-guide-title">
      <h2 id="llm-guide-title">{lang === "ur" ? "اے آئی چیٹ سے کوئی بھی موضوع سیکھیں" : "Learn any topic with an AI chat"}</h2>
      <p>{lang === "ur" ? "ٹول چنیں، نمونہ پرامپٹ آزمائیں اور جواب کو درسی مواد سے جانچیں۔" : "Choose a tool, try a sample prompt, and check the answer against class material."}</p>

      <h3>{lang === "ur" ? "چیٹ ٹول چنیں" : "Choose a chat tool"}</h3>
      {tools.map((tool) => (
        <details key={tool.id}>
          <summary><strong>{tool.name}</strong> <span>{t(tool.best)}</span></summary>
          <ol>{tool.steps.map((step) => <li key={step.en}>{t(step)}</li>)}</ol>
          <a href={tool.url} target="_blank" rel="noopener noreferrer">{lang === "ur" ? "کھولیں" : "Open"}: <bdi>{tool.label}</bdi> ↗</a>
        </details>
      ))}

      <h3>{lang === "ur" ? "مرحلہ 2: پرامپٹ کا ڈھانچہ" : "Step 2: The shape of a good prompt"}</h3>
      <p>{lang === "ur" ? "تین باتیں لکھیں: میں کون ہوں + مجھے کیا چاہیے + کس شکل میں۔" : "Write three things: who I am + what I need + what shape I want."}</p>
      <Prompt id="good" text={lang === "ur" ? "میں نویں جماعت کا طالب علم ہوں۔ نیورل نیٹ ورک آسان اردو میں سمجھائیں، روزمرہ مثال کے ساتھ، 5 سطروں میں۔" : "I am a Class 9 student. Explain a neural network in simple words, with an everyday example, in 5 lines."} />
      <p className="llm-bad">✗ {lang === "ur" ? "کمزور پرامپٹ: “نیورل نیٹ ورک بتاؤ”۔ جواب لمبا اور مشکل آئے گا۔" : "Weak prompt: “tell me neural network”. The answer will be long and hard."}</p>

      <h3>{lang === "ur" ? "مرحلہ 3: سیکھنے کے 5 پرامپٹ" : "Step 3: Five prompts to learn"}</h3>
      <p>{lang === "ur" ? "مثال: فوٹو سنتھیسس۔ اپنا موضوع بدل کر یہی ترتیب استعمال کریں۔" : "Example topic: photosynthesis. Swap in your own topic and keep the same order."}</p>
      {method.map((m, n) => <div key={m.title.en}><h4>{t(m.title)}</h4><Prompt id={`m${n}`} text={t(m.prompt)} /></div>)}

      <h3>{lang === "ur" ? "مرحلہ 4: مفید چھوٹے پرامپٹ" : "Step 4: Handy short prompts"}</h3>
      <ul>{extras.map((e) => <li key={e.en}>{t(e)}</li>)}</ul>

      <h3>{lang === "ur" ? "مرحلہ 5: دو ٹولز سے موازنہ" : "Step 5: Compare two tools"}</h3>
      <p>{lang === "ur" ? "ایک ہی سوال دو ٹولز سے پوچھیں اور جوابات ملائیں۔ فرق ہو تو کتاب یا استاد سے جانچیں۔ اس سے آپ سیکھتے ہیں کہ اے آئی غلط بھی ہو سکتا ہے۔" : "Ask the same question in two tools and compare the answers. If they differ, check a book or a teacher. This teaches you that AI can be wrong."}</p>

      <h3>{lang === "ur" ? "4 اصول" : "4 rules"}</h3>
      <ol>{rules.map((r) => <li key={r.en}>{t(r)}</li>)}</ol>
    </section>
  );
}
