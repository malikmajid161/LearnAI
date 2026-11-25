// Access entry implementation. Owner: Majid.
import { useState } from "react";
import { BrandLogo } from "../../BrandLogo";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../InterfaceLanguage";
import {
  joinClass,
  readClass,
  readStudents,
  saveClass,
  type AccessRole,
  type AccessSession,
} from "./preview-access";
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
  const group = readClass();
  function enter() {
    setError("");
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
    <div className="access-screen">
      <header>
        <BrandLogo />
        <InterfaceLanguageSwitch />
      </header>
      <main className="access-layout">
        <section className="access-intro">
          <p className="access-kicker">
            {ur ? "سیکھنے کا آغاز" : "Your learning space"}
          </p>
          <h1>
            {ur ? "آئیے، مل کر AI سیکھیں۔" : "A new way to understand AI."}
          </h1>
          <p>
            {ur
              ? "کہانیاں دیکھیں، مثالیں آزمائیں اور اپنے نتائج سمجھیں۔ اپنا کردار منتخب کر کے آغاز کریں۔"
              : "Explore animated lessons, try examples and explain what you discover. Choose your role to begin."}
          </p>
          <div className="access-journey">
            <span>{ur ? "دیکھیں" : "Watch"}</span>
            <i aria-hidden="true">→</i>
            <span>{ur ? "آزمائیں" : "Explore"}</span>
            <i aria-hidden="true">→</i>
            <span>{ur ? "سمجھیں" : "Understand"}</span>
          </div>
        </section>
        <section className="access-card">
          <h2>{ur ? "LearnAI میں خوش آمدید" : "Welcome to LearnAI"}</h2>
          <p>
            {ur
              ? "جاری رکھنے کے لیے اپنا کردار منتخب کریں۔"
              : "Choose how you would like to continue."}
          </p>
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
              {ur ? "نام (اختیاری)" : "Name (optional)"}
              <input
                value={name}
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
                    value={id}
                    maxLength={24}
                    onChange={(e) => setId(e.target.value)}
                    autoComplete="off"
                    dir="ltr"
                    placeholder="student01"
                  />
                </label>
                <label>
                  {ur ? "کلاس کوڈ" : "Class code"}
                  <input
                    required
                    value={code}
                    maxLength={12}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    autoComplete="off"
                    dir="ltr"
                    placeholder={group.code}
                  />
                  <small>
                    {ur
                      ? "اپنے استاد کا دیا ہوا کوڈ درج کریں۔"
                      : "Enter the code provided by your teacher."}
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
              <p className="access-error" role="alert">
                {error}
              </p>
            )}
            <button className="access-primary" type="submit">
              {ur
                ? role === "student"
                  ? "طالب علم کے طور پر جاری رکھیں"
                  : "استاد کے طور پر جاری رکھیں"
                : `Continue as ${role}`}
              <span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="access-preview-note">
            {ur
              ? "ابتدائی رسائی — اس مرحلے میں پاس ورڈ درکار نہیں۔"
              : "Preview access · Passwords are not required at this stage."}
          </p>
        </section>
      </main>
    </div>
  );
}
/** Teacher Home at this module boundary. */
export function TeacherHome({
  session,
  onCourse,
  onLeave,
}: {
  session: AccessSession;
  onCourse: () => void;
  onLeave: () => void;
}) {
  const { language } = useInterfaceLanguage(),
    ur = language === "ur";
  const [group, setGroup] = useState(readClass),
    [code, setCode] = useState(group.code),
    [name, setName] = useState(group.name),
    [message, setMessage] = useState("");
  const students = readStudents().filter((s) => s.classId === group.id);
  function save() {
    if (!/^[A-Z0-9-]{4,12}$/.test(code.trim())) {
      setMessage(
        ur
          ? "کوڈ میں ۴ سے ۱۲ انگریزی حروف یا اعداد استعمال کریں۔"
          : "Use 4–12 capital letters, numbers or hyphens.",
      );
      return;
    }
    try {
      const next = {
        ...group,
        code: code.trim(),
        name: name.trim() || group.name,
        teacher: session.name,
      };
      saveClass(next);
      setGroup(next);
      setMessage(
        ur ? "کلاس کی ترتیبات محفوظ ہو گئیں۔" : "Classroom settings saved.",
      );
    } catch {
      setMessage(
        ur
          ? "اس وقت محفوظ نہیں ہو سکا۔ دوبارہ کوشش کریں۔"
          : "Could not save right now. Try again.",
      );
    }
  }
  return (
    <div className="access-screen teacher-screen">
      <header>
        <BrandLogo />
        <div>
          <InterfaceLanguageSwitch />
          <button onClick={onLeave}>
            {ur ? "کردار تبدیل کریں" : "Switch role"}
          </button>
        </div>
      </header>
      <main>
        <div className="teacher-heading">
          <div>
            <p className="access-kicker">
              {ur ? "استاد کی جگہ" : "Teacher workspace"}
            </p>
            <h1>
              {ur ? `خوش آمدید، ${session.name}` : `Welcome, ${session.name}.`}
            </h1>
            <p>
              {ur
                ? "کلاس کوڈ شیئر کریں اور سیکھنے کا مواد کھولیں۔"
                : "Share a class code and explore the learning materials."}
            </p>
          </div>
          <button className="access-primary" onClick={onCourse}>
            {ur ? "کورس کھولیں" : "Open course"} →
          </button>
        </div>
        <div className="teacher-grid">
          <section className="access-card">
            <h2>{ur ? "آپ کی کلاس" : "Your classroom"}</h2>
            <label>
              {ur ? "کلاس کا نام" : "Class name"}
              <input
                value={name}
                maxLength={50}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              {ur ? "کلاس کوڈ" : "Class code"}
              <input
                value={code}
                maxLength={12}
                dir="ltr"
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
            </label>
            <button className="access-primary" onClick={save}>
              {ur ? "تبدیلیاں محفوظ کریں" : "Save changes"}
            </button>
            {message && <p role="status">{message}</p>}
            <p className="access-preview-note">
              {ur
                ? "یہ ابتدائی کلاس اس ڈیوائس پر محفوظ ہے۔"
                : "This preview classroom is saved on this device."}
            </p>
          </section>
          <section className="access-card">
            <h2>{ur ? "کلاس میں شامل طلبہ" : "Students who joined"}</h2>
            {students.length ? (
              <ul className="teacher-students">
                {students.map((s) => (
                  <li key={s.id}>
                    <strong>{s.name}</strong>
                    <span>{s.id}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                {ur
                  ? "ابھی کوئی طالب علم شامل نہیں ہوا۔ کلاس کوڈ شیئر کریں۔"
                  : "No students have joined yet. Share the class code to get started."}
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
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
          <InterfaceLanguageSwitch />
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
            {ur ? "کردار تبدیل کریں" : "Switch role"}
          </button>
        </section>
      )}
    </aside>
  );
}
