import { useEffect, useRef, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import type { AccessSession } from "./preview-access";
import { ServerError, teacherApi } from "./school-server";
import { PasswordVisibilityButton } from "./PasswordVisibilityButton";

export function TeacherSettings({ session, onClose, onSaved }: { session: AccessSession; onClose: () => void; onSaved: (session: AccessSession) => void }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  const dialog = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(session.name), [teacherId, setTeacherId] = useState(""), [school, setSchool] = useState("");
  const [currentPassword, setCurrent] = useState(""), [newPassword, setNew] = useState(""), [again, setAgain] = useState("");
  const [visible, setVisible] = useState(false), [loading, setLoading] = useState(true), [saving, setSaving] = useState(false), [error, setError] = useState(""), [retry, setRetry] = useState(0);
  useEffect(() => { const node = dialog.current!; node.showModal(); return () => node.close(); }, []);
  useEffect(() => { let live = true; setLoading(true); setError(""); void teacherApi.account(session).then(account => { if (live) { setName(account.name); setTeacherId(account.teacherId); setSchool(account.school); } }).catch(() => { if (live) setError(t("Could not load your account. Try again.", "آپ کا اکاؤنٹ لوڈ نہیں ہوا۔ دوبارہ کوشش کریں۔")); }).finally(() => { if (live) setLoading(false); }); return () => { live = false; }; }, [session, retry]);
  async function save() {
    if (loading || saving) return;
    if (!name.trim()) { setError(t("Enter your name.", "اپنا نام لکھیں۔")); return; }
    if (newPassword && newPassword.length < 6) { setError(t("Use at least 6 characters for the new password.", "نئے پاس ورڈ میں کم از کم ۶ حروف رکھیں۔")); return; }
    if (newPassword !== again) { setError(t("The new passwords do not match.", "نئے پاس ورڈ ایک جیسے نہیں۔")); return; }
    setSaving(true); setError("");
    try {
      const result = await teacherApi.updateAccount(session, { name: name.trim(), teacherId: teacherId.trim(), currentPassword, newPassword });
      onSaved({ ...session, name: result.name, remote: { ...session.remote!, token: result.token } }); onClose();
    } catch (e) {
      setError(e instanceof ServerError && e.reason === "current-password-incorrect" ? t("Your current password is incorrect.", "آپ کا موجودہ پاس ورڈ درست نہیں۔") : e instanceof ServerError && e.status === 429 ? t(`Wait ${e.retryAfter || 30} seconds, then try again.`, `${e.retryAfter || 30} سیکنڈ بعد دوبارہ کوشش کریں۔`) : e instanceof ServerError && e.reason === "teacher-id-taken" ? t("That Teacher ID is already used. Choose another.", "یہ استاد آئی ڈی پہلے سے موجود ہے۔ دوسرا چنیں۔") : e instanceof ServerError && e.reason === "invalid-teacher-id" ? t("Teacher ID: 3–30 letters, numbers or underscores, starting with a letter.", "استاد آئی ڈی ۳–۳۰ انگریزی حروف، نمبر یا انڈراسکور کا ہو اور حرف سے شروع ہو۔") : t("Could not save. Check your connection and try again.", "محفوظ نہیں ہوا۔ رابطہ دیکھ کر دوبارہ کوشش کریں۔"));
    } finally { setSaving(false); }
  }
  return <dialog ref={dialog} className="teacher-settings-dialog" dir={language === "ur" ? "rtl" : "ltr"} aria-labelledby="teacher-settings-title" onCancel={event => { if (saving) event.preventDefault(); else onClose(); }}>
    <header><div><h2 id="teacher-settings-title">{t("Account settings", "اکاؤنٹ کی ترتیبات")}</h2><p>{school}</p></div><button type="button" disabled={saving} onClick={onClose} aria-label={t("Close settings", "ترتیبات بند کریں")}>×</button></header>
    {loading ? <p role="status">{t("Loading your account…", "آپ کا اکاؤنٹ لوڈ ہو رہا ہے…")}</p> : <form onSubmit={event => { event.preventDefault(); void save(); }}>
      <label>{t("Your name", "آپ کا نام")}<input autoComplete="name" maxLength={80} value={name} onChange={e => setName(e.target.value)} required/></label>
      <label>{t("Teacher ID", "استاد آئی ڈی")}<input autoComplete="username" maxLength={30} dir="ltr" value={teacherId} onChange={e => setTeacherId(e.target.value)} placeholder="e.g. sir_ali"/></label>
      <label className="access-secret-field">{t("Current password", "موجودہ پاس ورڈ")}<input type={visible ? "text" : "password"} autoComplete="current-password" maxLength={64} value={currentPassword} onChange={e => setCurrent(e.target.value)} required/><PasswordVisibilityButton visible={visible} onChange={setVisible}/></label>
      <fieldset><legend>{t("Change password (optional)", "پاس ورڈ بدلیں (اختیاری)")}</legend><p>{t("Leave these two fields empty to keep your password.", "پاس ورڈ وہی رکھنے کے لیے یہ دو خانے خالی چھوڑ دیں۔")}</p>
      <label>{t("New password", "نیا پاس ورڈ")}<input type={visible ? "text" : "password"} autoComplete="new-password" maxLength={64} value={newPassword} onChange={e => setNew(e.target.value)}/></label>
      <label>{t("Repeat new password", "نیا پاس ورڈ دوبارہ لکھیں")}<input type={visible ? "text" : "password"} autoComplete="new-password" maxLength={64} value={again} onChange={e => setAgain(e.target.value)}/></label></fieldset>
      <p>{t("Your classes and student records stay the same. Changing login details signs out your other sessions.", "آپ کی کلاسیں اور طلبہ کے ریکارڈ وہی رہیں گے۔ لاگ اِن بدلنے پر آپ کے دوسرے سیشن سائن آؤٹ ہو جائیں گے۔")}</p>
      {error && <p role="alert">{error} <button type="button" disabled={saving} onClick={() => setRetry(value => value + 1)}>{t("Reload account", "اکاؤنٹ دوبارہ لوڈ کریں")}</button></p>}
      <footer><button type="button" disabled={saving} onClick={onClose}>{t("Cancel", "منسوخ کریں")}</button><button className="teacher-workspace-primary" disabled={saving} type="submit">{saving ? t("Saving…", "محفوظ ہو رہا ہے…") : t("Save changes", "تبدیلیاں محفوظ کریں")}</button></footer>
    </form>}
  </dialog>;
}
