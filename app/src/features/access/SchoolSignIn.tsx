// Code + PIN sign-in used when the app is connected to a school server. Owner: Majid.
import { useEffect, useState } from "react";
import { checkLoginCode, checkPin, checkServerAddress } from "@learnai/progress/validate";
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
    [showPin, setShowPin] = useState(false),
    [busy, setBusy] = useState(false);
  async function enter() {
    if (busy) return;
    setError("");
    // Checked here first, so a typing mistake does not use up one of the five tries.
    const typedCode = checkLoginCode(code);
    if (!typedCode.ok) {
      setError({
        empty: t("Type the login code from your slip.", "اپنی پرچی سے لاگ اِن کوڈ لکھیں۔"),
        short: t("The code is not complete. It looks like S-K7M4-QX29.", "کوڈ پورا نہیں ہے۔ یہ ایسا ہوتا ہے: S-K7M4-QX29"),
        long: t("The code is too long. It looks like S-K7M4-QX29.", "کوڈ زیادہ لمبا ہے۔ یہ ایسا ہوتا ہے: S-K7M4-QX29"),
        format: t("A student code starts with S and a teacher code with T.", "طالب علم کا کوڈ S سے اور استاد کا T سے شروع ہوتا ہے۔"),
      }[typedCode.error]);
      return;
    }
    const typedPin = checkPin(pin);
    if (!typedPin.ok) {
      setError({
        empty: t("Type your 6-number PIN.", "اپنا ۶ نمبروں کا PIN لکھیں۔"),
        digits: t("The PIN has numbers only, no letters.", "PIN میں صرف نمبر ہوتے ہیں، حروف نہیں۔"),
        length: t("The PIN has exactly 6 numbers.", "PIN میں پورے ۶ نمبر ہوتے ہیں۔"),
      }[typedPin.error]);
      return;
    }
    setBusy(true);
    try {
      onEnter(await schoolLogin(typedCode.value, typedPin.value));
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
      <form noValidate onSubmit={(e) => { e.preventDefault(); void enter(); }}>
        <label>
          {t("Login code", "لاگ اِن کوڈ")}
          <input required value={code} maxLength={30} dir="ltr" autoComplete="off" placeholder="e.g. S-K7M4-QX29" onChange={(e) => setCode(e.target.value.toUpperCase())} />
        </label>
        <label>
          PIN
          <input required value={pin} type={showPin ? "text" : "password"} inputMode="numeric" maxLength={12} dir="ltr" autoComplete="off" placeholder="••••••" onChange={(e) => setPin(e.target.value)} />
        </label>
        <button type="button" className="access-server-link access-pin-toggle" aria-pressed={showPin} onClick={() => setShowPin(!showPin)}>
          {showPin ? t("Hide PIN", "PIN چھپائیں") : t("Show PIN", "PIN دیکھیں")}
        </button>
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

declare global {
  interface Window {
    learnaiDesktop?: { findSchoolServer: () => Promise<string | null> };
  }
}

export function ConnectSchool({ onConnected }: { onConnected: () => void }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [open, setOpen] = useState(false),
    [url, setUrl] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [looking, setLooking] = useState(Boolean(window.learnaiDesktop)),
    [found, setFound] = useState("");
  // The desktop app looks for the school server on this Wi-Fi by itself.
  useEffect(() => {
    const finder = window.learnaiDesktop?.findSchoolServer;
    if (!finder) return;
    let live = true;
    finder()
      .then((address) => live && setFound(address ?? ""))
      .catch(() => {})
      .finally(() => live && setLooking(false));
    return () => {
      live = false;
    };
  }, []);
  async function joinFound() {
    if (busy || !found) return;
    setBusy(true);
    setError("");
    try {
      await connectServer(found);
      onConnected();
    } catch {
      setBusy(false);
      setError(t("No LearnAI school server answered at that address.", "اس پتے پر LearnAI کا اسکول server نہیں ملا۔"));
    }
  }
  async function connect() {
    if (busy) return;
    setError("");
    const address = checkServerAddress(url);
    if (!address.ok) {
      setError(address.error === "empty"
        ? t("Type the address your teacher gave you.", "استاد کا دیا ہوا پتہ لکھیں۔")
        : t("That is not an address. It looks like 192.168.1.10:8100", "یہ پتہ درست نہیں۔ یہ ایسا ہوتا ہے: 192.168.1.10:8100"));
      return;
    }
    setBusy(true);
    try {
      await connectServer(address.value);
      onConnected();
    } catch {
      setBusy(false);
      setError(t("No LearnAI school server answered at that address.", "اس پتے پر LearnAI کا اسکول server نہیں ملا۔"));
    }
  }
  if (!open)
    return (
      <>
        {looking && (
          <p role="status" className="access-hint">
            {t("Looking for your school server…", "آپ کا اسکول server ڈھونڈ رہے ہیں…")}
          </p>
        )}
        {found && (
          <button type="button" className="access-primary" disabled={busy} onClick={() => void joinFound()}>
            {t("Connect to my school", "میرے اسکول سے جڑیں")}
          </button>
        )}
        {error && <p className="access-error" role="alert">{error}</p>}
        <button type="button" className="access-server-link" onClick={() => setOpen(true)}>
          {found ? t("Type an address instead", "پتہ خود لکھیں") : t("Connect to a school server", "اسکول server سے جڑیں")}
        </button>
      </>
    );
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); void connect(); }}>
      <label>
        {t("School server address", "اسکول server کا پتہ")}
        <input required value={url} dir="ltr" autoComplete="off" placeholder="http://192.168.1.10:8100" onChange={(e) => setUrl(e.target.value)} />
      </label>
      {error && <p className="access-error" role="alert">{error}</p>}
      <button className="access-primary" type="submit" disabled={busy}>{t("Connect", "جڑیں")}</button>
    </form>
  );
}
