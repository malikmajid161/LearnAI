import { useEffect } from "react";
import { version } from "../../../package.json";
import { BrandLogo } from "../../BrandLogo";
import { InterfaceLanguageSwitch, useInterfaceLanguage } from "../../InterfaceLanguage";
import robot from "../../assets/learnai-robot-studio-clean.webp";
import "./public-web.css";

export function PublicWebEntry({ onStart, onSchool }: { onStart: () => void; onSchool: () => void }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  useEffect(() => {
    const root = document.getElementById("root");
    if (!root) return;
    const previous = { zoom: root.style.zoom, height: root.style.minHeight };
    const small = window.matchMedia("(max-width: 760px)");
    const fitLauncher = () => {
      root.style.zoom = small.matches ? "1" : previous.zoom;
      root.style.minHeight = small.matches ? "100dvh" : previous.height;
    };
    fitLauncher(); small.addEventListener("change", fitLauncher);
    return () => {
      small.removeEventListener("change", fitLauncher);
      root.style.zoom = previous.zoom;
      root.style.minHeight = previous.height;
    };
  }, []);
  const downloads = `https://github.com/malikmajid161/LearnAI/releases/download/v${version}`;
  const share = "https://wa.me/?text=" + encodeURIComponent(t("Learn AI in English or Urdu: ", "انگریزی یا اردو میں اے آئی سیکھیں: ") + new URL(".", window.location.href).href);
  return <div className="public-web-entry" dir={language === "ur" ? "rtl" : "ltr"}>
    <header><BrandLogo /><InterfaceLanguageSwitch /></header>
    <main>
      <section className="public-web-welcome">
        <p className="public-web-eyebrow">{t("LEARN AI, ANYWHERE", "کہیں بھی اے آئی سیکھیں")}</p>
        <h1>{t("Open or download LearnAI", "LearnAI کھولیں یا ڈاؤن لوڈ کریں")}</h1>
        <p>{t("Use the same LearnAI interface in your browser, or get the Windows app. Public learning can start without an account.", "براؤزر میں وہی LearnAI انٹرفیس استعمال کریں یا ونڈوز ایپ حاصل کریں۔ عوامی لرننگ اکاؤنٹ کے بغیر شروع ہو سکتی ہے۔")}</p>
        <button className="public-web-start" type="button" onClick={onStart}>{t("Open LearnAI", "LearnAI کھولیں")}</button>
        <p className="public-web-local-note">{t("Your progress stays on this device. Use this browser to continue.", "پیش رفت اسی ڈیوائس پر رہتی ہے۔ جاری رکھنے کے لیے یہی براؤزر استعمال کریں۔")}</p>
        <div className="public-web-secondary"><a href={share} target="_blank" rel="noreferrer">{t("Share on WhatsApp", "واٹس ایپ پر شیئر کریں")}</a><button type="button" onClick={onSchool}>{t("School sign in", "اسکول سائن اِن")}</button></div>
        <details className="public-web-downloads"><summary>{t("Windows app · download", "ونڈوز ایپ · ڈاؤن لوڈ")}</summary><p>{t("For Windows 10/11 laptops and PCs. Download, then open the installer.", "ونڈوز ۱۰/۱۱ والے لیپ ٹاپ اور پی سی کے لیے۔ ڈاؤن لوڈ کے بعد انسٹالر کھولیں۔")}</p><div><a href={`${downloads}/LearnAI-Electron-Setup-${version}-x64.exe`}>{t("Install Windows app", "ونڈوز ایپ انسٹال کریں")}</a><a href={`${downloads}/LearnAI.exe`}>{t("Portable EXE", "پورٹیبل EXE")}</a></div><small>{t("Version", "ورژن")} {version}</small></details>
      </section>
      <figure className="public-web-art"><img src={robot} alt="" width="880" height="880"/><figcaption><span>{t("Learn", "سمجھیں")}</span><span>{t("Try", "آزمائیں")}</span><span>{t("Check", "جانچیں")}</span></figcaption></figure>
      <details className="public-web-more"><summary>{t("Progress and school accounts", "پیش رفت اور اسکول اکاؤنٹس")}</summary><p className="public-web-local-note">{t("Progress and datasets are local to this browser. Clearing browser data removes them. School administration and online AI use a connected school server.", "پیش رفت اور ڈیٹا سیٹس اسی براؤزر میں محفوظ ہیں۔ براؤزر کا ڈیٹا صاف کرنے سے یہ مٹ جاتے ہیں۔ اسکول انتظام اور آن لائن اے آئی کے لیے منسلک اسکول سرور ضروری ہے۔")}</p></details>
    </main>
    <footer>{t("Open this link anytime. A teacher laptop does not need to be running.", "یہ لنک کسی بھی وقت کھولیں۔ استاد کا لیپ ٹاپ چلنا ضروری نہیں۔")}</footer>
  </div>;
}
