// Access entry implementation. Owner: Majid.
import { useState } from "react";
import studioRobot from "../../assets/learnai-robot-studio-clean.webp";
import "./studio-sign-in.css";
import { BrandLogo } from "../../BrandLogo";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../InterfaceLanguage";
import {
  joinClass,
  readClass,
  type AccessRole,
  type AccessSession,
} from "./preview-access";
import { ConnectSchool, SchoolSignIn } from "./SchoolSignIn";
import { readServer } from "./school-server";
import "./access.css";
/** Access Entry at this module boundary. */
export function AccessEntry({
  onEnter,
}: {
  onEnter: (session: AccessSession) => void;
}) {
  const { language } = useInterfaceLanguage(),
    ur = language === "ur";
  const [role, setRole] = useState<AccessRole>("student"),
    [id, setId] = useState(""),
    [name, setName] = useState(""),
    [code, setCode] = useState(""),
    [error, setError] = useState("");
  const [errorField, setErrorField] = useState<"id" | "code" | null>(null);
  const [server, setServer] = useState(readServer);
  const group = readClass();
  function enter() {
    setError("");
    setErrorField(null);
    try {
      onEnter(
        role === "student"
          ? joinClass(id, name, code)
          : {
              role: "teacher",
              id: "local-teacher",
              name: name.trim() || group.teacher,
              classId: group.id,
            },
      );
    } catch (e) {
      setErrorField(e instanceof Error && e.message === "student-id" ? "id" : "code");
      setError(
        e instanceof Error && e.message === "student-id"
          ? ur
            ? "طالب علم کی شناخت میں ۲ سے ۲۴ انگریزی حروف، اعداد یا انڈر اسکور استعمال کریں۔"
            : "Use 2–24 letters, numbers, underscores or hyphens for the student ID."
          : ur
            ? "کلاس کوڈ درست نہیں ہے۔ اپنے استاد سے کوڈ کی تصدیق کریں۔"
            : "That class code does not match. Check the code with your teacher.",
      );
    }
  }
  return (
    <div className="access-screen studio-sign-in">
      <header>
        <BrandLogo />
        <InterfaceLanguageSwitch />
      </header>
      <main className="studio-sign-in-layout">
        <section className="access-card">
          {server ? <SchoolSignIn onEnter={onEnter} onDisconnect={() => setServer("")} /> : <>
          <h1>{role === "student"
            ? (ur ? "اپنی کلاس میں شامل ہوں" : "Join your class")
            : (ur ? "استاد کا ورک اسپیس کھولیں" : "Teacher sign in")}</h1>
          <p>{role === "student"
            ? (ur ? "اپنے استاد کی دی ہوئی تفصیلات درج کریں۔" : "Enter the details your teacher gave you.")
            : (ur ? "اپنی کلاس اور طلبہ کی پیش رفت دیکھیں۔" : "Manage your classroom and view student progress.")}</p>
          <div
            className="access-roles"
            role="group"
            aria-label={ur ? "کردار" : "Role"}
          >
            {(["student", "teacher"] as const).map((value) => (
              <button
                key={value}
                aria-pressed={role === value}
                onClick={() => {
                  setRole(value);
                  setError("");
                  setErrorField(null);
                }}
              >
                {value === "student"
                  ? ur
                    ? "طالب علم"
                    : "Student"
                  : ur
                    ? "استاد"
                    : "Teacher"}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              enter();
            }}
          >
            <label>
              {ur ? "نام" : "Name"}
              <input
                value={name}
                placeholder={ur ? "اپنا نام درج کریں" : "Enter your name"}
                maxLength={50}
                onChange={(e) => setName(e.target.value)}
                autoComplete="off"
              />
            </label>
            {role === "student" && (
              <>
                <label>
                  {ur ? "طالب علم کی شناخت" : "Student ID"}
                  <input
                    required
                    aria-invalid={errorField === "id" || undefined}
                    aria-describedby={errorField === "id" ? "access-form-error" : undefined}
                    value={id}
                    maxLength={24}
                    onChange={(e) => setId(e.target.value)}
                    autoComplete="off"
                    dir="ltr"
                    placeholder="e.g. student01"
                  />
                </label>
                <label>
                  {ur ? "کلاس کوڈ" : "Class code"}
                  <input
                    required
                    aria-invalid={errorField === "code" || undefined}
                    aria-describedby={errorField === "code" ? "access-form-error" : undefined}
                    value={code}
                    maxLength={12}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    autoComplete="off"
                    dir="ltr"
                    placeholder={`e.g. ${group.code}`}
                  />
                  <small>
                    {ur
                      ? "اپنے استاد کا دیا ہوا کوڈ درج کریں۔"
                      : "Your teacher will share your class code."}
                  </small>
                </label>
              </>
            )}
            {role === "teacher" && (
              <div className="access-teacher-note">
                {ur
                  ? "اپنی کلاس کا کوڈ سیٹ کریں اور سیکھنے کے مواد تک رسائی حاصل کریں۔"
                  : "Set your classroom code and open the learning materials."}
              </div>
            )}
            {error && (
              <p id="access-form-error" className="access-error" role="alert">
                {error}
              </p>
            )}
            <button className="access-primary" type="submit">
              {ur
                ? role === "student"
                  ? "طالب علم کے طور پر جاری رکھیں"
                  : "استاد کے طور پر جاری رکھیں"
                : role === "student" ? "Join class" : "Open Teacher Workspace"}
              <span aria-hidden="true">→</span>
            </button>
          </form>
          <ConnectSchool onConnected={() => setServer(readServer())} />
          </>}
        </section>
        <section className="studio-sign-in-art">
          <img src={studioRobot} alt="" width="1280" height="720" />
          <div>
            <p>{ur ? "اے آئی سیکھنے کی آپ کی جگہ" : "YOUR AI LEARNING SPACE"}</p>
            <h2>{ur ? "آسان قدموں سے اے آئی سیکھیں۔" : "Discover AI, one step at a time."}</h2>
            <p>{ur ? "آسان اسباق دیکھیں۔ خود سرگرمیاں کریں۔ مختصر کوئز سے اپنی سمجھ جانچیں اور اپنی پیش رفت دیکھیں۔" : "Watch simple lessons. Try hands-on activities. Take a short quiz, and see your progress grow."}</p>
            <ol className="studio-learning-steps" aria-label={ur ? "سیکھنے کا طریقہ" : "How you will learn"}><li><span>1</span>{ur ? "سمجھیں" : "Learn"}</li><li><span>2</span>{ur ? "آزمائیں" : "Try"}</li><li><span>3</span>{ur ? "جانچیں" : "Check"}</li></ol>
            <small className="studio-role-summary">{ur ? "طلبہ خود آزما کر سیکھتے ہیں۔ اساتذہ ان کی پیش رفت دیکھتے ہیں۔" : "Students learn by doing. Teachers follow their progress."}</small>
          </div>
        </section>
      </main>
    </div>
  );
}
export { TeacherHome } from "./TeacherHome";

/** Access Menu at this module boundary. */
export function AccessMenu({
  session,
  onLeave,
  onTeacher,
}: {
  session: AccessSession;
  onLeave: () => void;
  onTeacher?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const { language } = useInterfaceLanguage(),
    ur = language === "ur";
  return (
    <aside className="access-menu">
      <button
        className="access-avatar"
        aria-label={ur ? "اکاؤنٹ کھولیں" : "Open account"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {session.name.slice(0, 1).toUpperCase()}
      </button>
      {open && (
        <section>
          <strong>{session.name}</strong>
          <small>
            {session.role === "teacher"
              ? ur
                ? "استاد"
                : "Teacher"
              : ur
                ? "طالب علم"
                : "Student"}
          </small>
          {onTeacher && (
            <button
              onClick={() => {
                setOpen(false);
                onTeacher();
              }}
            >
              {ur ? "استاد کا صفحہ" : "Teacher workspace"}
            </button>
          )}
          <button onClick={onLeave}>
            {session.remote ? (ur ? "سائن آؤٹ" : "Sign out") : ur ? "کردار تبدیل کریں" : "Switch role"}
          </button>
        </section>
      )}
    </aside>
  );
}
