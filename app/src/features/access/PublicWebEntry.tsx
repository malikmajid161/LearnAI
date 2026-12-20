import { useEffect, useState } from "react";
import { version } from "../../../package.json";
import { BrandLogo } from "../../BrandLogo";
import { InterfaceLanguageSwitch, useInterfaceLanguage } from "../../InterfaceLanguage";
import robot from "../../assets/learnai-robot-studio-clean.webp";
import "./public-web.css";

export function PublicWebEntry({ onStart, onSchool }: { onStart: () => void; onSchool: () => void }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  const [more, setMore] = useState(false);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 761px)");
    const adapt = () => setMore(wide.matches);
    adapt(); wide.addEventListener("change", adapt);
    return () => wide.removeEventListener("change", adapt);
  }, []);
  const downloads = `https://github.com/malikmajid161/LearnAI/releases/download/v${version}`;
  const share = "https://wa.me/?text=" + encodeURIComponent(t("Learn AI in English or Urdu: ", "انگریزی یا اردو میں اے آئی سیکھیں: ") + new URL(".", window.location.href).href);
  return <div className="public-web-entry" dir={language === "ur" ? "rtl" : "ltr"}>
    <header><BrandLogo /><InterfaceLanguageSwitch /></header>
    <main>
      <section className="public-web-welcome">
        <p className="public-web-eyebrow">{t("LEARN AI, ANYWHERE", "کہیں بھی اے آئی سیکھیں")}</p>
        <h1>{t("Your AI classroom. On any screen.", "آپ کی اے آئی کلاس، ہر اسکرین پر۔")}</h1>
        <p>{t("Lessons and quizzes on your phone. Real model labs on your laptop. Start without an account.", "فون پر اسباق اور کوئز، لیپ ٹاپ پر اصل ماڈل لیبز۔ اکاؤنٹ کے بغیر شروع کریں۔")}</p>
        <button className="public-web-start" type="button" onClick={onStart}>{t("Start learning", "سیکھنا شروع کریں")}</button>
        <p className="public-web-local-note">{t("Your progress stays on this device. Use this browser to continue.", "پیش رفت اسی ڈیوائس پر رہتی ہے۔ جاری رکھنے کے لیے یہی براؤزر استعمال کریں۔")}</p>
        <div className="public-web-secondary"><a href={share} target="_blank" rel="noreferrer">{t("Share on WhatsApp", "واٹس ایپ پر شیئر کریں")}</a><button type="button" onClick={onSchool}>{t("School sign in", "اسکول سائن اِن")}</button></div>
        <details className="public-web-downloads"><summary>{t("Windows app · download", "ونڈوز ایپ · ڈاؤن لوڈ")}</summary><p>{t("For Windows 10/11 laptops and PCs. Download, then open the installer.", "ونڈوز ۱۰/۱۱ والے لیپ ٹاپ اور پی سی کے لیے۔ ڈاؤن لوڈ کے بعد انسٹالر کھولیں۔")}</p><div><a href={`${downloads}/LearnAI-Electron-Setup-${version}-x64.exe`}>{t("Install Windows app", "ونڈوز ایپ انسٹال کریں")}</a><a href={`${downloads}/LearnAI.exe`}>{t("Portable EXE", "پورٹیبل EXE")}</a></div><small>{t("Version", "ورژن")} {version}</small></details>
      </section>
      <figure className="public-web-art"><img src={robot} alt="" width="880" height="880"/><figcaption><span>{t("Learn", "سمجھیں")}</span><span>{t("Try", "آزمائیں")}</span><span>{t("Check", "جانچیں")}</span></figcaption></figure>
      <details className="public-web-more" open={more} onToggle={event => setMore(event.currentTarget.open)}><summary>{t("What is included?", "کیا شامل ہے؟")}</summary><section className="public-web-features" aria-label={t("Your learning tools", "آپ کے تعلیمی ٹولز")}>
        <article><span aria-hidden="true">01</span><h2>{t("Watch ideas come alive", "خیالات کو سمجھیں")}</h2><p>{t("Live lessons with English and Urdu narration and captions.", "انگریزی اور اردو آواز اور کیپشن کے ساتھ رواں اسباق۔")}</p></article>
        <article><span aria-hidden="true">02</span><h2>{t("Learn by doing", "خود آزما کر سیکھیں")}</h2><p>{t("Activities, practice checks and quizzes follow the same course path.", "اسی کورس کے راستے پر سرگرمیاں، مشقیں اور کوئز۔")}</p></article>
        <article><span aria-hidden="true">03</span><h2>{t("Train a real model", "اصل ماڈل ٹرین کریں")}</h2><p>{t("Use included public data or your own examples. Models compute results on your device.", "شامل عوامی ڈیٹا یا اپنی مثالیں استعمال کریں۔ ماڈل آپ کی ڈیوائس پر نتائج نکالتے ہیں۔")}</p></article>
      </section><p className="public-web-local-note">{t("Progress and datasets are local to this browser. Clearing browser data removes them. School administration and online AI use a connected school server.", "پیش رفت اور ڈیٹا سیٹس اسی براؤزر میں محفوظ ہیں۔ براؤزر کا ڈیٹا صاف کرنے سے یہ مٹ جاتے ہیں۔ اسکول انتظام اور آن لائن اے آئی کے لیے منسلک اسکول سرور ضروری ہے۔")}</p></details>
    </main>
    <footer>{t("Open this link anytime. A teacher laptop does not need to be running.", "یہ لنک کسی بھی وقت کھولیں۔ استاد کا لیپ ٹاپ چلنا ضروری نہیں۔")}</footer>
  </div>;
}

export function PublicLearnerMenu({ onLeave }: { onLeave: () => void }) {
  const { language } = useInterfaceLanguage();
  return <details className="public-learner-menu"><summary>{language === "ur" ? "اس ڈیوائس پر" : "On this device"}</summary><div><p>{language === "ur" ? "آپ کی پیش رفت اسی براؤزر میں محفوظ ہے۔" : "Your progress is saved in this browser."}</p><button type="button" onClick={onLeave}>{language === "ur" ? "ابتدائی صفحے پر واپس" : "Back to welcome"}</button></div></details>;
}
