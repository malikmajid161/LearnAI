import { useEffect, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { staffSignIn, saveServer } from "./school-server";
import type { AccessSession } from "./preview-access";
import type { HostCredentials, HostStatus } from "./school-host-types";
import { PasswordVisibilityButton } from "./PasswordVisibilityButton";
import "./school-host.css";

export function SchoolHostPanel({ onBack, onReady }: { onBack: () => void; onReady: (session?: AccessSession) => void }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  const api = window.learnaiDesktop?.schoolHost;
  const [status, setStatus] = useState<HostStatus | null>(null);
  const [school, setSchool] = useState("");
  const [teacher, setTeacher] = useState("");
  const [credentials, setCredentials] = useState<HostCredentials | null>(null);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let mounted = true;
    api?.status().then(value => { if (mounted) setStatus(value); }).catch(() => { if (mounted) setError(t("Could not check this laptop's server. Try opening the app again.", "اس لیپ ٹاپ کا سرور چیک نہیں ہو سکا۔ ایپ دوبارہ کھولیں۔")); }).finally(() => { if (mounted) setBusy(false); });
    return () => { mounted = false; };
  }, []);
  async function start() {
    if (!api || busy) return;
    setError(""); setBusy(true);
    try {
      if (!status?.configured) {
        if (!school.trim() || !teacher.trim()) throw new Error("names-required");
        const created = await api.setup({ school: school.trim(), teacher: teacher.trim() });
        setCredentials(created);
      }
      setStatus(await api.start());
    } catch (e) {
      const code = String(e);
      setError(code.includes("port-in-use")
        ? t("Another server is using port 8100. Close that server, then try again.", "دوسرا سرور پورٹ 8100 استعمال کر رہا ہے۔ اسے بند کرکے دوبارہ آزمائیں۔")
        : code.includes("names-required") ? t("Enter the school name and your name.", "اسکول کا نام اور اپنا نام لکھیں۔")
        : t("The server could not start. Try again. If Windows asks, allow access on your private school network.", "سرور شروع نہیں ہو سکا۔ دوبارہ آزمائیں۔ ونڈوز پوچھے تو اپنے نجی اسکول نیٹ ورک پر اجازت دیں۔"));
      try { setStatus(await api.status()); } catch { /* Keep the retry controls available. */ }
    } finally { setBusy(false); }
  }
  async function openWorkspace() {
    if (busy || !status?.running) return;
    setBusy(true); setError(""); saveServer("http://127.0.0.1:8100");
    try {
      if (credentials?.teacherCode && credentials.teacherPin) {
        const result = await staffSignIn(credentials.teacherCode, credentials.teacherPin);
        onReady(result.session);
      } else onReady();
    } catch { setError(t("The server is running. Could not open your workspace; retry or sign in with your teacher code and PIN.", "سرور چل رہا ہے۔ ورک اسپیس نہیں کھل سکی؛ دوبارہ آزمائیں یا استاد کے کوڈ اور PIN سے سائن اِن کریں۔")); }
    finally { setBusy(false); }
  }
  return <section className="school-host-panel">
    <button type="button" className="access-server-link" onClick={onBack} disabled={busy}>← {t("Back", "واپس")}</button>
    <h1>{status?.running ? t("This laptop is your school server", "یہ لیپ ٹاپ آپ کا اسکول سرور ہے") : t("Make this laptop the school server", "اس لیپ ٹاپ کو اسکول سرور بنائیں")}</h1>
    <p>{t("Students connect to this laptop on the same Wi-Fi. No extra installation is needed.", "طلبہ اسی وائی فائی پر اس لیپ ٹاپ سے جڑیں گے۔ الگ انسٹالیشن کی ضرورت نہیں۔")}</p>
    <ol className="school-host-steps"><li>{t("Start server", "سرور شروع کریں")}</li><li>{t("Create a class", "کلاس بنائیں")}</li><li>{t("Share the class code", "کلاس کوڈ دیں")}</li></ol>
    {busy && <p role="status">{t("Please wait…", "انتظار کریں…")}</p>}
    {status && !status.available && <p role="alert">{t("The server is missing from this build. Use the complete LearnAI application.", "اس بلڈ میں سرور موجود نہیں۔ مکمل LearnAI ایپ استعمال کریں۔")}</p>}
    {status?.available && !status.running && <form onSubmit={e => { e.preventDefault(); void start(); }}>
      {!status.configured && <><label>{t("School name", "اسکول کا نام")}<input required maxLength={80} value={school} onChange={e => setSchool(e.target.value)}/></label><label>{t("Your name (teacher)", "آپ کا نام (استاد)")}<input required maxLength={80} value={teacher} onChange={e => setTeacher(e.target.value)}/></label></>}
      {status.configured && <p>{t("Your school is already set up. Existing classes and records will be kept.", "آپ کا اسکول پہلے سے بنا ہے۔ موجودہ کلاسیں اور ریکارڈ محفوظ رہیں گے۔")}</p>}
      <button className="access-primary" disabled={busy}>{t("Start school server", "اسکول سرور شروع کریں")}</button>
    </form>}
      {credentials?.teacherCode && <div className="school-host-credentials"><strong>{t("Save your private teacher login", "اپنا نجی استاد لاگ اِن محفوظ کریں")}</strong><p>{t("Shown once. Keep these private; students need only the class code.", "صرف ایک بار دکھایا جائے گا۔ نجی رکھیں؛ طلبہ کو صرف کلاس کوڈ دیں۔")}</p><label>{t("Teacher code", "استاد کا کوڈ")}<input dir="ltr" readOnly value={credentials.teacherCode}/></label><label className="access-secret-field">{t("Teacher PIN", "استاد PIN")}<input dir="ltr" readOnly type={visible ? "text" : "password"} value={credentials.teacherPin ?? ""}/><PasswordVisibilityButton visible={visible} onChange={setVisible} pin/></label></div>}
    {status?.running && <>
      <div className="school-host-running" role="status">● {t("Server running", "سرور چل رہا ہے")}</div>
      <p>{t("Students open LearnAI, choose Student and connect to the same Wi-Fi. The app finds this server automatically. Give them only the class code.", "طلبہ LearnAI کھولیں، طالب علم منتخب کریں اور اسی وائی فائی سے جڑیں۔ ایپ یہ سرور خود تلاش کرے گی۔ انہیں صرف کلاس کوڈ دیں۔")}</p><details className="school-host-links"><summary>{t("Optional browser access", "براؤزر سے رسائی کا اختیاری طریقہ")}</summary>{status.urls.length ? status.urls.map(url => <code key={url} dir="ltr">{url}</code>) : <p>{t("Connect this laptop to Wi-Fi or a hotspot to connect students.", "طلبہ کو جوڑنے کے لیے لیپ ٹاپ کو وائی فائی یا ہاٹ اسپاٹ سے جوڑیں۔")}</p>}</details>
      <p>{t("Keep LearnAI open and this laptop awake during class.", "کلاس کے دوران LearnAI کھلا اور لیپ ٹاپ جاگتا رکھیں۔")}</p>
      <button type="button" className="access-primary" disabled={busy} onClick={() => void openWorkspace()}>{t("Open teacher workspace", "استاد کا ورک اسپیس کھولیں")} →</button>
    </>}
    {error && <p className="access-error" role="alert">{error}</p>}
  </section>;
}

export function SchoolHostStatus() {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  const [status, setStatus] = useState<HostStatus | null>(null);
  const [restarting, setRestarting] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let mounted = true;
    const update = () => window.learnaiDesktop?.schoolHost?.status().then(value => { if (mounted) setStatus(value); }).catch(() => {});
    void update(); const timer = window.setInterval(update, 10000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, []);
  if (!status?.configured) return null;
  if (!status.running) return <aside className="school-host-banner"><strong>{t("School server stopped", "اسکول سرور بند ہے")}</strong><button type="button" disabled={restarting} onClick={async () => { setRestarting(true); setError(""); try { const next = await window.learnaiDesktop?.schoolHost?.start(); if (next) setStatus(next); } catch { setError(t("Could not restart the server. Close other LearnAI windows and try again.", "سرور دوبارہ شروع نہیں ہو سکا۔ LearnAI کی دوسری ونڈوز بند کرکے دوبارہ آزمائیں۔")); } finally { setRestarting(false); } }}>{restarting ? t("Starting…", "شروع ہو رہا ہے…") : t("Start server", "سرور شروع کریں")}</button>{error && <span role="alert">{error}</span>}</aside>;
  return <aside className="school-host-banner"><strong>● {t("This laptop: server running", "یہ لیپ ٹاپ: سرور چل رہا ہے")}</strong><span>{t("Keep this app open. Students open LearnAI on the same Wi-Fi; share your class code with them.", "ایپ کھلی رکھیں۔ طلبہ اسی وائی فائی پر LearnAI کھولیں؛ انہیں اپنی کلاس کا کوڈ دیں۔")}</span><details><summary>{t("Optional browser access", "براؤزر سے رسائی کا اختیاری طریقہ")}</summary>{status.urls.map(url => <code key={url} dir="ltr">{url}</code>)}</details></aside>;
}
