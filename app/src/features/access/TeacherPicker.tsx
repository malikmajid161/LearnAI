import { rememberedTeacher, rememberTeacher } from "./teacher-connection";
import { useEffect, useRef, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { checkServerAddress } from "@learnai/progress/validate";
import {
  connectServer,
  listPublicTeachers,
  type PublicTeacher,
} from "./school-server";

export function TeacherPicker({ onConnected, autoConnect = false, retrySearch = false }: { onConnected: () => void; autoConnect?: boolean; retrySearch?: boolean }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [remembered] = useState(rememberedTeacher);
  const cancelSearch = useRef<() => void>(() => {});
  const [teachers, setTeachers] = useState<PublicTeacher[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [address, setAddress] = useState("");
  const [attempt, setAttempt] = useState(0);
  const canDiscover = Boolean(window.learnaiDesktop?.findSchoolServers);
  const checkedAddress = address ? checkServerAddress(address) : null;
  const openSchoolDirectly = !canDiscover && window.location.protocol === "https:" && checkedAddress?.ok && new URL(checkedAddress.value).protocol === "http:";
  useEffect(() => {
    let live = true;
    setBusy(true);
    setError("");
    const manual = address ? checkServerAddress(address) : null;
    if (!canDiscover && (!manual || (manual.ok && window.location.protocol === "https:" && new URL(manual.value).protocol === "http:"))) {
      setTeachers([]); setBusy(false); return;
    }
    if (manual && !manual.ok) {
      setError(
        t(
          "Check the address your teacher gave you.",
          "استاد کا دیا ہوا پتہ درست لکھیں۔",
        ),
      );
      setBusy(false);
      return;
    }
    let retry: number | undefined;
    let connected = false;
    let teachersFound = false;
    const cancel = () => { live = false; window.clearTimeout(retry); };
    cancelSearch.current = cancel;
    async function connect(teacher: PublicTeacher) {
      if (!live) return;
      await connectServer(teacher.server, () => live);
      if (!live) return;
      rememberTeacher(teacher);
      connected = true;
      onConnected();
    }
    async function find() {
      // A saved IP may now belong to another teacher: check identity before reusing it.
      if (autoConnect && remembered && !manual) {
        try {
          const teachers = await listPublicTeachers(remembered.server);
          const match = teachers.find(teacher => teacher.id === remembered.id);
          if (match) {
            await connect({ ...match, server: remembered.server });
            return;
          }
        } catch { /* Rediscover the same teacher if the saved address changed. */ }
      }
      const servers = manual?.ok ? [manual.value] : await window.learnaiDesktop?.findSchoolServers?.() ?? [];
      if (!live) return;
      const found = await Promise.allSettled(
        [...new Set(servers)].map(async server =>
          (await listPublicTeachers(server)).map(teacher => ({ ...teacher, server }))),
      );
      if (!live) return;
      const unique = new Map<string, PublicTeacher>();
      for (const result of found)
        if (result.status === "fulfilled")
          for (const teacher of result.value) unique.set(teacher.id, teacher);
      const teachers = [...unique.values()];
      teachersFound = teachers.length > 0;
      setTeachers(teachers);
      const match = autoConnect && !manual && remembered ? teachers.find(teacher => teacher.id === remembered.id) : null;
      if (match) await connect(match);
      else if (autoConnect && retrySearch && !remembered && teachers.length === 1) await connect(teachers[0]);
    }
    void find()
      .catch(() => {
        if (live)
          setError(
            t(
              "Could not search. Check the Wi-Fi and try again.",
              "تلاش نہیں ہو سکی۔ وائی فائی دیکھ کر دوبارہ کوشش کریں۔",
            ),
          );
      })
      .finally(() => {
        if (live) {
          setBusy(false);
          if (((retrySearch && canDiscover && !teachersFound) || (autoConnect && remembered)) && !connected && !manual)
            retry = window.setTimeout(() => setAttempt(value => value + 1), 10000);
        }
      });
    return cancel;
  }, [attempt, autoConnect, remembered, retrySearch, canDiscover]);
  return (
    <section className="teacher-picker">
      <h2>{!canDiscover ? t("Find your school", "اپنا اسکول تلاش کریں") : autoConnect && remembered ? t("Connecting to your teacher", "آپ کے استاد سے رابطہ ہو رہا ہے") : t("Choose your teacher", "اپنا استاد منتخب کریں")}</h2>
      {autoConnect && remembered && <p>{t(`Remembered teacher: ${remembered.name}. Your sign-in opens automatically when their server is available.`, `یاد رکھا گیا استاد: ${remembered.name}۔ سرور دستیاب ہونے پر سائن اِن خود کھل جائے گا۔`)}</p>}
      <p>
        {!canDiscover ? t("Use the school address shown on your teacher’s laptop. Connect to that school first; then use its class code and your Student ID/password.", "استاد کے لیپ ٹاپ پر دکھایا گیا اسکول کا پتہ استعمال کریں۔ پہلے اسی اسکول سے جڑیں، پھر اس کا کلاس کوڈ اور اپنی اسٹوڈنٹ آئی ڈی / پاس ورڈ استعمال کریں۔") : autoConnect && remembered ? t(
          "Use the same Wi-Fi as your teacher. Sign in to continue with your saved progress. Choose a name below only if you want to change teachers.",
          "استاد والے وائی فائی سے جڑیں۔ اپنی محفوظ پیش رفت کے ساتھ جاری رکھنے کے لیے سائن اِن کریں۔ استاد بدلنا ہو تو نیچے نام چنیں۔",
        ) : t(
          "Use the same Wi-Fi as your teacher. Choose their name, then enter their class code. Your teacher will accept your join request.",
          "استاد والے وائی فائی سے جڑیں۔ ان کا نام چنیں، پھر ان کی کلاس کا کوڈ لکھیں۔ استاد آپ کی شمولیت کی درخواست قبول کریں گے۔",
        )}
      </p>
      {busy && (
        <p role="status">
          {t(
            "Looking for teachers on this Wi-Fi…",
            "اس وائی فائی پر اساتذہ تلاش ہو رہے ہیں…",
          )}
        </p>
      )}
      {!busy && teachers.length === 0 && canDiscover && (
        <p role="status">
          {t(
            "No teacher found yet. Ask your teacher to start their school server, then search again.",
            "ابھی استاد نہیں ملا۔ استاد سے اسکول سرور شروع کرنے کو کہیں، پھر دوبارہ تلاش کریں۔",
          )}
        </p>
      )}
      <div className="teacher-picker-list">
        {teachers.map((teacher) => (
          <button
            key={teacher.id}
            type="button"
            disabled={busy}
            onClick={async () => {
              cancelSearch.current();
              setBusy(true);
              setError("");
              try {
                await connectServer(teacher.server);
                rememberTeacher(teacher);
                onConnected();
              } catch {
                setError(
                  t(
                    "Could not connect to this teacher. Check the Wi-Fi and try again.",
                    "اس استاد سے رابطہ نہیں ہوا۔ وائی فائی دیکھ کر دوبارہ کوشش کریں۔",
                  ),
                );
                setBusy(false);
              }
            }}
          >
            <strong>{teacher.name}</strong>
            <span>{teacher.school}</span>
            <span>{t("Choose this teacher", "یہ استاد منتخب کریں")} →</span>
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="access-error">
          {error}
        </p>
      )}
      {canDiscover && <button
        type="button"
        disabled={busy}
        onClick={() => {
          setAddress("");
          setAttempt((value) => value + 1);
        }}
      >
        {t("Find teachers again", "اساتذہ دوبارہ تلاش کریں")}
      </button>}
      <details open={!canDiscover || undefined}>
        <summary>{canDiscover ? t("More connection options", "رابطے کے مزید طریقے") : t("School address", "اسکول کا پتہ")}</summary>
        <label>
          {t("Teacher's server address", "استاد کے سرور کا پتہ")}
          <input
            dir="ltr"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="192.168.1.20:8100"
          />
        </label>
        {openSchoolDirectly && checkedAddress?.ok ? <div className="access-school-browser-link"><p>{t("Open your teacher’s school page on the same Wi-Fi to use class sign-in. Keep the teacher’s server running.", "کلاس میں سائن اِن کے لیے اسی وائی فائی پر استاد کا اسکول صفحہ کھولیں۔ استاد کا سرور چلتا رہنا چاہیے۔")}</p><a className="access-primary" href={checkedAddress.value + "/"} target="_blank" rel="noreferrer">{t("Open school sign-in", "اسکول کا سائن اِن کھولیں")} →</a></div> : <button
          type="button"
          disabled={busy}
          onClick={() => setAttempt((value) => value + 1)}
        >
          {t("Find teacher at this address", "اس پتے پر استاد تلاش کریں")}
        </button>}
      </details>
    </section>
  );
}
