import { useEffect, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { checkServerAddress } from "@learnai/progress/validate";
import {
  connectServer,
  listPublicTeachers,
  type PublicTeacher,
} from "./school-server";

export function TeacherPicker({ onConnected }: { onConnected: () => void }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [teachers, setTeachers] = useState<PublicTeacher[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [address, setAddress] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setBusy(true);
    setError("");
    const manual = address ? checkServerAddress(address) : null;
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
    const find = manual?.ok
      ? Promise.resolve([manual.value])
      : window.learnaiDesktop!.findSchoolServers!();
    void find
      .then(async (servers) => {
        const found = await Promise.allSettled(
          [...new Set(servers)].map(async (server) =>
            (await listPublicTeachers(server)).map((teacher) => ({
              ...teacher,
              server,
            })),
          ),
        );
        if (!live) return;
        const unique = new Map<string, PublicTeacher>();
        for (const result of found)
          if (result.status === "fulfilled")
            for (const teacher of result.value) unique.set(teacher.id, teacher);
        setTeachers([...unique.values()]);
      })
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
        if (live) setBusy(false);
      });
    return () => {
      live = false;
    };
  }, [attempt]);
  return (
    <section className="teacher-picker">
      <h2>{t("Choose your teacher", "اپنا استاد منتخب کریں")}</h2>
      <p>
        {t(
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
      {!busy && teachers.length === 0 && (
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
              setBusy(true);
              setError("");
              try {
                await connectServer(teacher.server);
                sessionStorage.setItem(
                  "learnai.selected-teacher",
                  JSON.stringify(teacher),
                );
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
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setAddress("");
          setAttempt((value) => value + 1);
        }}
      >
        {t("Find teachers again", "اساتذہ دوبارہ تلاش کریں")}
      </button>
      <details>
        <summary>{t("More connection options", "رابطے کے مزید طریقے")}</summary>
        <label>
          {t("Teacher's server address", "استاد کے سرور کا پتہ")}
          <input
            dir="ltr"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="192.168.1.20:8100"
          />
        </label>
        <button
          type="button"
          disabled={busy}
          onClick={() => setAttempt((value) => value + 1)}
        >
          {t("Find teacher at this address", "اس پتے پر استاد تلاش کریں")}
        </button>
      </details>
    </section>
  );
}
