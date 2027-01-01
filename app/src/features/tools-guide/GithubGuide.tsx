// Outside-tool checklist (FR-TLG-003) and a first GitHub repository walk-through (FR-TLG-004). Owner: Majid.
import { useId } from "react";

type Lang = "en" | "ur";
const pick = (lang: Lang, en: string, ur: string) => (lang === "ur" ? ur : en);

export function OutsideToolChecklist({ lang }: { lang: Lang }) {
  const t = (en: string, ur: string) => pick(lang, en, ur);
  const id = useId();
  const items = [
    [
      "Most outside tools need an internet connection and an account. Many ask for an email address.",
      "زیادہ تر بیرونی ٹولز کے لیے انٹرنیٹ اور اکاؤنٹ چاہیے ہوتا ہے۔ کئی ای میل ایڈریس مانگتے ہیں۔",
    ],
    [
      "Some tools have an age limit. Ask your teacher or a parent before you sign up.",
      "کچھ ٹولز کی عمر کی حد ہوتی ہے۔ سائن اپ سے پہلے استاد یا والدین سے پوچھیں۔",
    ],
    [
      "Free plans have limits and can change. Never enter card details for class work.",
      "مفت پلان کی حدیں ہوتی ہیں اور بدل سکتی ہیں۔ کلاس کے کام کے لیے کارڈ کی معلومات کبھی نہ لکھیں۔",
    ],
    [
      "Never type passwords, ID numbers or private details about yourself or others into a tool.",
      "کسی ٹول میں پاس ورڈ، شناختی نمبر یا اپنی یا دوسروں کی نجی معلومات نہ لکھیں۔",
    ],
    [
      "Write down which tool you used and what you asked, so you can credit it in your work.",
      "لکھ لیں کہ کون سا ٹول استعمال کیا اور کیا پوچھا، تاکہ اپنے کام میں اس کا حوالہ دے سکیں۔",
    ],
  ];
  return (
    <section className="tools-guide-checklist" aria-labelledby={id}>
      <h2 id={id}>{t("Before you open an outside tool", "بیرونی ٹول کھولنے سے پہلے")}</h2>
      <ul>
        {items.map(([en, ur]) => (
          <li key={en}>{t(en, ur)}</li>
        ))}
      </ul>
    </section>
  );
}

export function GithubGuide({ lang }: { lang: Lang }) {
  const t = (en: string, ur: string) => pick(lang, en, ur);
  const id = useId();
  const steps = [
    [
      "Create an account",
      "اکاؤنٹ بنائیں",
      "GitHub accounts are for people aged 13 or older. Ask your teacher first, and use a password only you know.",
      "گٹ ہب اکاؤنٹ 13 سال یا زیادہ عمر کے لوگوں کے لیے ہیں۔ پہلے استاد سے پوچھیں اور ایسا پاس ورڈ رکھیں جو صرف آپ جانتے ہوں۔",
    ],
    [
      "Create a repository",
      "ریپوزیٹری بنائیں",
      "A repository is a folder for one project. Choose New, give it a short name such as leaf-classifier, keep it Private while you learn, and tick Add a README file.",
      "ریپوزیٹری ایک پراجیکٹ کا فولڈر ہے۔ New چنیں، چھوٹا نام دیں جیسے leaf-classifier، سیکھتے وقت اسے Private رکھیں اور Add a README file پر نشان لگائیں۔",
    ],
    [
      "Organise your files",
      "فائلیں ترتیب دیں",
      "Put data in a data folder, code in a code folder and notes in the README. Never upload passwords, keys or other people's personal data.",
      "ڈیٹا data فولڈر میں، کوڈ code فولڈر میں اور نوٹس README میں رکھیں۔ پاس ورڈ، کیز یا دوسروں کی نجی معلومات کبھی اپ لوڈ نہ کریں۔",
    ],
    [
      "Make a commit",
      "کمٹ کریں",
      "A commit is a saved snapshot with a message. Choose Add file, then Upload files, add your files, write a short message such as Add first photos, and press Commit changes.",
      "کمٹ پیغام کے ساتھ محفوظ کی گئی تصویر جیسا ہے۔ Add file پھر Upload files چنیں، فائلیں شامل کریں، چھوٹا پیغام لکھیں جیسے Add first photos اور Commit changes دبائیں۔",
    ],
    [
      "Write the README",
      "README لکھیں",
      "Say what the project does, how to use it, who made it, and which data and AI tools you used.",
      "لکھیں کہ پراجیکٹ کیا کرتا ہے، کیسے استعمال ہوتا ہے، کس نے بنایا اور کون سا ڈیٹا اور اے آئی ٹولز استعمال ہوئے۔",
    ],
    [
      "Share the link",
      "لنک شیئر کریں",
      "Copy the address from your browser, for example github.com/your-name/leaf-classifier. A Private repository cannot be opened by others, so invite your teacher or make it Public only if your teacher agrees.",
      "براؤزر سے ایڈریس کاپی کریں، مثلاً github.com/your-name/leaf-classifier۔ Private ریپوزیٹری دوسرے نہیں کھول سکتے، اس لیے استاد کو مدعو کریں یا استاد کی اجازت ہو تو Public کریں۔",
    ],
  ];
  return (
    <section className="tools-guide-github" aria-labelledby={id}>
      <h2 id={id}>{t("Share your project on GitHub", "اپنا پراجیکٹ گٹ ہب پر شیئر کریں")}</h2>
      <ol>
        {steps.map(([en, ur, textEn, textUr]) => (
          <li key={en}>
            <strong>{t(en, ur)}</strong>
            <p>{t(textEn, textUr)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
