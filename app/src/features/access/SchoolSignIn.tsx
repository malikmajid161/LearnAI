// Code + PIN sign-in used when the app is connected to a school server. Owner: Majid.
import { useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import type { AccessSession } from "./preview-access";
import { connectServer, saveServer, schoolLogin, serverIsFixed, ServerError } from "./school-server";

export function SchoolSignIn({
  onEnter,
  onDisconnect,
}: {
  onEnter: (session: AccessSession) => void;
  onDisconnect: () => void;
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [code, setCode] = useState(""),
    [pin, setPin] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function enter() {
    setBusy(true);
    setError("");
    try {
      onEnter(await schoolLogin(code, pin));
    } catch (e) {
      const status = e instanceof ServerError ? e.status : -1;
      setError(
        status === 401 ? t("That code or PIN is not correct.", "کوڈ یا PIN درست نہیں ہے۔")
        : status === 429 ? t("Too many wrong tries. Wait 15 minutes or ask your teacher.", "بہت بار غلط کوشش ہوئی۔ ۱۵ منٹ انتظار کریں یا استاد سے پوچھیں۔")
        : t("Could not reach the school server. Check the internet or ask your teacher.", "اسکول کے server سے رابطہ نہیں ہو سکا۔ انٹرنیٹ دیکھیں یا استاد سے پوچھیں۔"),
      );
      setBusy(false);
    }
  }
  return (
    <>
      <h1>{t("Sign in to your school", "اپنے اسکول میں سائن اِن کریں")}</h1>
      <p>{t("Students and teachers use the code and PIN on their slip.", "طلبہ اور اساتذہ اپنی پرچی پر لکھا کوڈ اور PIN استعمال کریں۔")}</p>
      <form onSubmit={(e) => { e.preventDefault(); void enter(); }}>
        <label>
          {t("Login code", "لاگ اِن کوڈ")}
          <input required value={code} maxLength={20} dir="ltr" autoComplete="off" placeholder="e.g. S-K7M4-QX29" onChange={(e) => setCode(e.target.value.toUpperCase())} />
        </label>
        <label>
          PIN
          <input required value={pin} type="password" inputMode="numeric" maxLength={6} dir="ltr" autoComplete="off" placeholder="••••••" onChange={(e) => setPin(e.target.value)} />
        </label>
        {error && <p className="access-error" role="alert">{error}</p>}
        <button className="access-primary" type="submit" disabled={busy}>
          {busy ? t("Signing in…", "سائن اِن ہو رہا ہے…") : t("Sign in", "سائن اِن کریں")}
          <span aria-hidden="true">→</span>
        </button>
      </form>
      {!serverIsFixed() && (
        <button type="button" className="access-server-link" onClick={() => { saveServer(""); onDisconnect(); }}>
          {t("Use this computer without a school server", "اسکول server کے بغیر یہی کمپیوٹر استعمال کریں")}
        </button>
      )}
    </>
  );
}

export function ConnectSchool({ onConnected }: { onConnected: () => void }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [open, setOpen] = useState(false),
    [url, setUrl] = useState(""),
    [error, setError] = useState("");
  async function connect() {
    setError("");
    try {
      await connectServer(url);
      onConnected();
    } catch {
      setError(t("No LearnAI school server answered at that address.", "اس پتے پر LearnAI کا اسکول server نہیں ملا۔"));
    }
  }
  if (!open)
    return (
      <button type="button" className="access-server-link" onClick={() => setOpen(true)}>
        {t("Connect to a school server", "اسکول server سے جڑیں")}
      </button>
    );
  return (
    <form onSubmit={(e) => { e.preventDefault(); void connect(); }}>
      <label>
        {t("School server address", "اسکول server کا پتہ")}
        <input required value={url} dir="ltr" autoComplete="off" placeholder="http://192.168.1.10:8100" onChange={(e) => setUrl(e.target.value)} />
      </label>
      {error && <p className="access-error" role="alert">{error}</p>}
      <button className="access-primary" type="submit">{t("Connect", "جڑیں")}</button>
    </form>
  );
}
