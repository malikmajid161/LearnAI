// Teacher screen for FR-ACC-007: open a chapter or lesson out of order, for the class or one student, and take it back. Owner: Majid.
import { useCallback, useEffect, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { teacherApi, type ClassGrant } from "./school-server";
import type { AccessSession } from "./preview-access";
import "./grant-access.css";

const TARGET = /^[1-9][0-9]?\.[1-9][0-9]?$/;

export function GrantAccess({ session, classId, students }: {
  session: AccessSession;
  classId: string;
  students: { id: string; name: string }[];
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [grants, setGrants] = useState<ClassGrant[]>([]);
  const [scope, setScope] = useState<"chapter" | "lesson">("chapter");
  const [chapter, setChapter] = useState("2");
  const [lesson, setLesson] = useState("");
  const [who, setWho] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(() => {
    teacherApi.grants(session, classId).then(setGrants).catch(() => setMessage(t("Could not load access grants.", "رسائی کی فہرست لوڈ نہیں ہو سکی۔")));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, classId]);
  useEffect(load, [load]);

  const target = scope === "chapter" ? chapter : lesson.trim();
  const valid = scope === "chapter" || TARGET.test(target);
  const nameOf = (id: string | null) => (id ? students.find((s) => s.id === id)?.name ?? t("Removed student", "ہٹایا گیا طالب علم") : t("Whole class", "پوری کلاس"));
  const label = (g: { scope: string; target: string }) => g.scope === "chapter" ? t(`Chapter ${g.target}`, `باب ${g.target}`) : t(`Lesson ${g.target}`, `سبق ${g.target}`);

  async function give() {
    if (busy || !valid) return;
    const forWhom = who ? nameOf(who) : t("the whole class", "پوری کلاس");
    if (!window.confirm(t(`Open ${scope} ${target} for ${forWhom}, even if earlier chapters are not passed?`, `${forWhom} کے لیے ${label({ scope, target })} کھولیں، چاہے پچھلے باب پاس نہ ہوں؟`))) return;
    setBusy(true); setMessage("");
    try {
      await teacherApi.grant(session, classId, { scope, target, ...(who ? { student_id: who } : {}) });
      setLesson(""); load();
      setMessage(t("Access granted. Students see it after their next sync.", "رسائی دے دی گئی۔ طلبہ اگلی سنک کے بعد دیکھیں گے۔"));
    } catch { setMessage(t("Could not give access. Check the connection and try again.", "رسائی نہیں دی جا سکی۔ کنکشن دیکھ کر دوبارہ کوشش کریں۔")); }
    setBusy(false);
  }

  async function remove(g: ClassGrant) {
    if (busy || !window.confirm(t(`Take back ${label(g)} for ${nameOf(g.studentId)}?`, `${nameOf(g.studentId)} کے لیے ${label(g)} واپس لیں؟`))) return;
    setBusy(true); setMessage("");
    try { await teacherApi.removeGrant(session, classId, g.id); load(); }
    catch { setMessage(t("Could not take it back. Try again.", "واپس نہیں لیا جا سکا۔ دوبارہ کوشش کریں۔")); }
    setBusy(false);
  }

  return (
    <section className="teacher-workspace-roster grant-access" aria-labelledby="grant-access-title">
      <h2 id="grant-access-title">{t("Open a chapter or lesson early", "باب یا سبق پہلے کھولیں")}</h2>
      <p>{t("Use this when a student or the class should skip ahead. Every grant is recorded with your name and the time.", "جب کسی طالب علم یا کلاس کو آگے بڑھنا ہو تو یہ استعمال کریں۔ ہر اجازت آپ کے نام اور وقت کے ساتھ محفوظ ہوتی ہے۔")}</p>
      <div className="grant-access-form">
        <label>{t("What to open", "کیا کھولنا ہے")}
          <select value={scope} onChange={(e) => setScope(e.target.value as "chapter" | "lesson")}>
            <option value="chapter">{t("A chapter", "ایک باب")}</option>
            <option value="lesson">{t("A lesson", "ایک سبق")}</option>
          </select>
        </label>
        {scope === "chapter" ? (
          <label>{t("Chapter", "باب")}
            <select value={chapter} onChange={(e) => setChapter(e.target.value)}>
              {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        ) : (
          <label>{t("Lesson number, like 3.2", "سبق نمبر، جیسے 3.2")}
            <input value={lesson} inputMode="decimal" onChange={(e) => setLesson(e.target.value)} aria-invalid={lesson !== "" && !valid} />
          </label>
        )}
        <label>{t("For", "کس کے لیے")}
          <select value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="">{t("Whole class", "پوری کلاس")}</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <button type="button" disabled={busy || !valid} onClick={give}>{t("Give access", "رسائی دیں")}</button>
      </div>
      {scope === "lesson" && lesson !== "" && !valid && <p role="alert">{t("Write the lesson as chapter.lesson, for example 3.2.", "سبق کو باب.سبق کی شکل میں لکھیں، مثلاً 3.2۔")}</p>}
      {message && <p role="status">{message}</p>}
      {grants.length > 0 && (
        <ul className="grant-access-list">
          {grants.map((g) => (
            <li key={g.id}>
              <span><strong>{label(g)}</strong> · {nameOf(g.studentId)} · {new Date(g.at * 1000).toLocaleString()}</span>
              <button type="button" disabled={busy} onClick={() => remove(g)}>{t("Take back", "واپس لیں")}</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
