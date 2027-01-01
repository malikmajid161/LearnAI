import { useEffect, useRef } from "react";
import { version } from "../../../package.json";
import { BrandLogo } from "../../BrandLogo";
import { InterfaceLanguageSwitch, useInterfaceLanguage } from "../../InterfaceLanguage";
import robot from "../../assets/learnai-robot-studio-clean.webp";
import { chapterLessons, lessonCount } from "./course-progress";
import "./public-web.css";

const downloads = `https://github.com/malikmajid161/LearnAI/releases/download/v${version}`;
/** Only a web link shows this chooser. The EXE keeps its original entry. */
export function PublicWebEntry({ onContinue }: { onContinue: () => void }) {
  const pending = useRef<number | undefined>(undefined);
  useEffect(() => {
    const cancel = () => window.clearTimeout(pending.current);
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      cancel();
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", cancel);
    };
  }, []);
  useEffect(() => {
    const root = document.getElementById("root");
    if (!root) return;
    const previousZoom = root.style.zoom, previousHeight = root.style.minHeight;
    root.style.zoom = "1"; root.style.minHeight = "100dvh";
    return () => { root.style.zoom = previousZoom; root.style.minHeight = previousHeight; };
  }, []);
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  return <div className="web-launch" dir={language === "ur" ? "rtl" : "ltr"}>
    <header><BrandLogo /><InterfaceLanguageSwitch /></header>
    <main><div className="web-launch-copy"><span className="web-launch-eyebrow">LearnAI</span>
      <h1>{language === "ur" ? "اے آئی سیکھنے کی آپ کی جگہ۔" : <>Your AI <span className="web-launch-mark">learning</span> space.</>}</h1>
      <p>{t("Learn, explore and practise. Choose how you want to open LearnAI.", "سمجھیں، دریافت کریں اور مشق کریں۔ LearnAI کھولنے کا طریقہ چنیں۔")}</p>
      <div className="web-launch-choices">
        <a className="web-launch-download" href="learnai://update" onClick={() => {
          window.clearTimeout(pending.current);
          pending.current = window.setTimeout(() => {
            if (!document.hidden && document.hasFocus()) window.location.assign(`${downloads}/LearnAI-Electron-Setup-${version}-x64.exe`);
          }, 2400);
        }}><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="m3 5 8-1v7H3zm10-1 8-1v8h-8zM3 13h8v7l-8-1zm10 0h8v8l-8-1z"/></svg><span>{t("Download for Windows", "ونڈوز کے لیے ڈاؤن لوڈ کریں")}<small>{t("Open and check for updates or install", "اپ ڈیٹ چیک کریں یا انسٹال کریں")}</small></span><b aria-hidden="true">↓</b></a>
        <button type="button" onClick={onContinue}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/></svg><span>{t("Continue on browser", "براؤزر میں جاری رکھیں")}<small>{t("No installation needed", "انسٹال کرنے کی ضرورت نہیں")}</small></span><b aria-hidden="true">→</b></button>
      </div>
    <a href={`${downloads}/LearnAI-Electron-Setup-${version}-x64.exe`}>{t("Download installer directly", "انسٹالر براہ راست ڈاؤن لوڈ کریں")}</a>
    </div><figure><img src={robot} alt="" width="880" height="880"/><figcaption><span>{t("Learn", "سمجھیں")}</span><span>{t("Try", "آزمائیں")}</span><span>{t("Discover", "دریافت کریں")}</span></figcaption></figure></main>
    <ul className="web-launch-facts" aria-label={t("What is open now", "ابھی کیا کھلا ہے")}>
      <li><strong>{chapterLessons.length}</strong><span>{t("Chapters open", "باب کھلے ہیں")}</span></li>
      <li><strong>{lessonCount}</strong><span>{t("Guided lessons", "رہنمائی والے سبق")}</span></li>
      <li><strong>2</strong><span>{t("Languages: English and Urdu", "زبانیں: انگریزی اور اردو")}</span></li>
      <li><strong>{t("Free", "مفت")}</strong><span>{t("No account needed in the browser", "براؤزر میں اکاؤنٹ کے بغیر")}</span></li>
    </ul>
  </div>;
}
/** Account-free learning remains optional; the original sign-in is the main entry. */
export function PublicWebActions({ onStart }: { onStart: () => void }) {
  const { language } = useInterfaceLanguage();
  return <div className="public-web-actions"><button type="button" onClick={onStart}>{language === "ur" ? "سائن اِن کے بغیر سیکھیں" : "Learn without signing in"}</button><small>{language === "ur" ? "پیش رفت اسی براؤزر میں محفوظ رہتی ہے۔" : "Progress stays in this browser."}</small></div>;
}
