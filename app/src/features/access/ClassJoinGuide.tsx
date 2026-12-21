import { useEffect, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { readServer } from "./school-server";

export function ClassJoinGuide({
  code,
  open,
  className,
}: {
  code: string;
  open: boolean;
  className: string;
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [copied, setCopied] = useState("");
  const [schoolLinks, setSchoolLinks] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const host = window.learnaiDesktop?.schoolHost;
        const candidates = host ? (await host.status()).urls : [readServer()];
        const links = candidates.filter(value => {
          try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol) && !["localhost", "0.0.0.0", "[::1]"].includes(url.hostname) && !url.hostname.startsWith("127."); }
          catch { return false; }
        });
        if (live) setSchoolLinks([...new Set(links)]);
      } catch { /* The class code and desktop discovery remain available. */ }
    })();
    return () => { live = false; };
  }, []);
  return (
    <div className="class-join-guide">
      <p>
        {t("Give students this class code", "طلبہ کو یہ کلاس کوڈ دیں")} ·{" "}
        <strong>{className}</strong>
      </p>
      <div className="class-join-code-row">
        <output
          dir="ltr"
          data-testid="class-code"
          aria-label={t("Class code", "کلاس کوڈ")}
        >
          {code}
        </output>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setCopied(t("Class code copied.", "کلاس کوڈ کاپی ہو گیا۔"));
            } catch {
              setCopied(
                t(
                  "Select the code above and copy it, or read it to the class.",
                  "اوپر کوڈ منتخب کرکے کاپی کریں یا کلاس کو پڑھ کر بتائیں۔",
                ),
              );
            }
          }}
        >
          {t("Copy class code", "کلاس کوڈ کاپی کریں")}
        </button>
      </div>
      {copied && <p role="status">{copied}</p>}
      <p role="status" className="class-join-status" data-open={open}>
        {open
          ? t(
              "Joining is open. Students can join now.",
              "شمولیت کھلی ہے۔ طلبہ اب شامل ہو سکتے ہیں۔",
            )
          : t(
              "Joining is closed. Press Open joining below before inviting new students.",
              "شمولیت بند ہے۔ نئے طلبہ کو بلانے سے پہلے نیچے شمولیت کھولیں دبائیں۔",
            )}
      </p>
      {schoolLinks.length > 0 && <div className="class-school-link"><strong>{t("Students using a browser: open this school link", "براؤزر والے طلبہ: اسکول کا یہ لنک کھولیں")}</strong><p>{t("Use the same Wi-Fi. Open this address, then enter the class code above. 127.0.0.1 opens the student's own laptop, not your school server.", "اسی وائی فائی سے جڑیں۔ یہ پتہ کھول کر اوپر والا کلاس کوڈ لکھیں۔ 127.0.0.1 سے طالب علم کا اپنا لیپ ٹاپ کھلتا ہے، آپ کا اسکول سرور نہیں۔")}</p>{schoolLinks.map(link => <a key={link} href={link} target="_blank" rel="noreferrer"><bdi>{link}</bdi></a>)}<button type="button" onClick={async () => { try { await navigator.clipboard.writeText(schoolLinks[0]); setCopied(t("School link copied. Share it with students on your Wi-Fi.", "اسکول کا لنک کاپی ہو گیا۔ اسی وائی فائی والے طلبہ کو دیں۔")); } catch { setCopied(t("Select the school address above and copy it.", "اوپر اسکول کا پتہ منتخب کرکے کاپی کریں۔")); } }}>{t("Copy school link", "اسکول کا لنک کاپی کریں")}</button></div>}
      <details className="class-join-instructions"><summary>
        {t("What students do on their laptop", "طلبہ اپنے لیپ ٹاپ پر کیا کریں")}
      </summary>
      <ol>
        <li>
          {t(
            "Connect to the same Wi-Fi as the teacher. Keep the teacher's LearnAI app open.",
            "استاد والے وائی فائی سے جڑیں۔ استاد کی LearnAI ایپ کھلی رہنی چاہیے۔",
          )}
        </li>
        <li>
          {t(
            "Choose Student, then Join a class. Enter this code and press Continue. Check the class and teacher before creating your account.",
            "طالب علم اور پھر کلاس میں شامل ہوں منتخب کریں۔ یہ کوڈ درج کریں اور جاری رکھیں دبائیں۔ کلاس اور استاد کا نام چیک کریں۔",
          )}
        </li>
        <li>
          {t(
            "Enter your full name, Student ID and password. Press Request to join. Your class opens when the teacher accepts.",
            "پورا نام، اسٹوڈنٹ آئی ڈی اور پاس ورڈ لکھ کر درخواست بھیجیں۔ استاد کی منظوری کے بعد کلاس کھل جائے گی۔",
          )}
        </li>
        <li>
          {t(
            "Already have an account? Sign in with your Student ID and password. Open My classes from your account menu to join another class.",
            "اکاؤنٹ موجود ہے؟ اسٹوڈنٹ آئی ڈی اور پاس ورڈ سے سائن اِن کریں۔ دوسری کلاس میں شامل ہونے کے لیے اکاؤنٹ میں میری کلاسیں کھولیں۔",
          )}
        </li>
      </ol>
      <p className="class-join-note">
        {t(
          "Students do not need the teacher code or teacher PIN. If the school is not found, check the Wi-Fi and press Find my school again on the student's app.",
          "طلبہ کو استاد کا کوڈ یا PIN نہیں چاہیے۔ اسکول نہ ملے تو وائی فائی دیکھیں اور طالب علم کی ایپ میں میرا اسکول دوبارہ تلاش کریں دبائیں۔",
        )}
      </p></details>
    </div>
  );
}
