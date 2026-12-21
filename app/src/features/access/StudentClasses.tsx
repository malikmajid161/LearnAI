import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { checkClassCode, formatClassCode } from "@learnai/progress/validate";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import type { AccessSession } from "./preview-access";
import {
  joinAnother, myClasses, previewClass, ServerError,
  type ClassPreview, type Membership,
} from "./school-server";
import "./student-classes.css";

export function StudentClasses({ session }: { session: AccessSession }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  const dialog = useRef<HTMLDialogElement>(null);
  const [rows, setRows] = useState<Membership[]>([]);
  const [code, setCode] = useState("");
  const [preview, setPreview] = useState<ClassPreview>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const unavailable = t("Could not reach the school. Check your connection.", "اسکول سے رابطہ نہیں ہو سکا۔ کنکشن چیک کریں۔");

  async function refresh() {
    setBusy(true);
    setError("");
    try { setRows(await myClasses(session)); }
    catch { setError(unavailable); }
    finally { setBusy(false); }
  }

  async function submit() {
    if (busy) return;
    const checked = checkClassCode(code);
    if (!checked.ok) return setError(t("Enter the eight-character class code.", "آٹھ حروف کا کلاس کوڈ لکھیں۔"));
    setBusy(true);
    setError("");
    try {
      if (!preview) {
        setPreview(await previewClass(checked.value, session.remote!.server));
        return;
      }
      await joinAnother(session, checked.value);
      setCode("");
      setPreview(undefined);
      await refresh();
    } catch (e) {
      const messages: Record<string, string> = {
        "invalid-class-code": t("Check your class code.", "کلاس کوڈ چیک کریں۔"),
        "registration-closed": t("This class is closed to new students.", "اس کلاس میں داخلہ بند ہے۔"),
        "different-school": t("Choose a class at your school.", "اپنے اسکول کی کلاس منتخب کریں۔"),
        "already-joined": t("You already have a request or membership here.", "آپ کی رکنیت یا درخواست موجود ہے۔"),
        locked: t("Too many attempts. Try again later.", "کچھ دیر بعد دوبارہ کوشش کریں۔"),
      };
      setError(e instanceof ServerError ? messages[e.reason] ?? unavailable : unavailable);
    } finally { setBusy(false); }
  }

  return <>
    <button type="button" onClick={() => {
      setCode(""); setPreview(undefined); dialog.current?.showModal(); void refresh();
    }}>{t("My classes", "میری کلاسیں")}</button>
    {createPortal(<dialog className="student-classes" ref={dialog} aria-labelledby="my-classes-heading"
      dir={language === "ur" ? "rtl" : "ltr"}>
      <header>
        <h2 id="my-classes-heading">{t("My classes", "میری کلاسیں")}</h2>
        <button type="button" onClick={() => dialog.current?.close()}>{t("Close","بند کریں")}</button>
      </header>
      <ul>{rows.map((row, index) => <li key={index}>
        <div><strong>{row.name}</strong><br/>{row.teacher}</div>
        <span>{row.state === "approved" ? t("Joined","شامل") : row.state === "pending"
          ? t("Awaiting approval","منظوری کا انتظار") : t("Declined","مسترد")}</span>
      </li>)}</ul>
      <form onSubmit={e => { e.preventDefault(); void submit(); }}>
        <label>{t("Join another class", "دوسری کلاس میں شامل ہوں")}
          <input aria-label={t("Class code","کلاس کوڈ")} dir="ltr" placeholder="K7M2-Q9XB"
            value={code} disabled={busy} onChange={e => {
              setCode(formatClassCode(e.target.value)); setPreview(undefined); setError("");
            }}/>
        </label>
        {preview && <div role="status"><strong>{preview.name}</strong> · {preview.teacher}
          <p>{t("After approval, this teacher can view your learning progress.", "منظوری کے بعد یہ استاد آپ کی پیش رفت دیکھ سکیں گے۔")}</p>
        </div>}
        {error && <div role="alert">{error}</div>}
        <button disabled={busy} type="submit">{busy ? t("Please wait…","انتظار کریں…") : preview
          ? t("Request to join","درخواست بھیجیں") : t("Continue","جاری رکھیں")}</button>
      </form>
    </dialog>, document.body)}
  </>;
}
