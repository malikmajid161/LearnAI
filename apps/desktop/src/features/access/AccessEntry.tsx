// Access entry implementation. Owner: Majid.
import { useState } from "react";
import accessArtwork from "../../assets/sign-in-book.png";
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
    <div className="access-screen sign-in-screen">
      <header>
        <BrandLogo />
        <InterfaceLanguageSwitch />
      </header>
      <main className="access-layout">
        <section className="access-intro">
          <span className="sign-in-eyebrow">
            {ur ? "مصنوعی ذہانت سیکھنے کا سفر" : "Your AI learning journey"}
          </span>
          <h1>
            {ur ? "بڑے خیال۔" : "Big ideas."}
            <br />
            {ur ? "چھوٹی دریافتیں۔" : "Small discoveries."}
          </h1>
          <p>
            {ur
              ? "انٹرایکٹو اسباق، تخلیقی تجربات اور عملی سرگرمیوں کے ذریعے مصنوعی ذہانت سمجھیں۔"
              : "Understand AI through interactive lessons, creative experiments, and hands-on learning."}
          </p>
          <img className="sign-in-artwork" src={accessArtwork} alt="" />
          <ul className="sign-in-steps">
            <li>
              <span aria-hidden="true">▷</span>
              {ur ? "دیکھیں" : "Watch"}
            </li>
            <li>
              <span aria-hidden="true">◇</span>
              {ur ? "کھوجیں" : "Explore"}
            </li>
            <li>
              <span aria-hidden="true">✧</span>
              {ur ? "سمجھیں" : "Understand"}
            </li>
          </ul>
        </section>
        <section className="access-card">
          <h2>{ur ? "LearnAI میں خوش آمدید" : "Welcome to LearnAI"}</h2>
          <p>
            {ur
              ? "جاری رکھنے کے لیے اپنا کردار منتخب کریں۔"
              : "Choose your role to get started."}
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
                <span aria-hidden="true">
                  {value === "student" ? "🎓" : "▣"}
                </span>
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
            <span aria-hidden="true">🔒</span>
            {ur
              ? "ابتدائی رسائی — اس مرحلے میں پاس ورڈ درکار نہیں۔"
              : "Preview access · No password required"}
          </p>
        </section>
      </main>
      <footer className="sign-in-footer">
        {ur ? "سیکھیں۔ آزمائیں۔ دریافت کریں۔" : "Learn. Experiment. Discover."}
      </footer>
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
  async function copyClassCode() {
    try {
      await navigator.clipboard.writeText(group.code);
      setMessage(ur ? "کلاس کوڈ کاپی ہو گیا۔" : "Class code copied.");
    } catch {
      setMessage(
        ur
          ? "کوڈ منتخب کر کے کاپی کریں۔"
          : "Select the saved code and copy it manually.",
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
          <span
            className="teacher-avatar"
            title={session.name}
            aria-hidden="true"
          >
            {session.name.slice(0, 1).toUpperCase()}
          </span>
        </div>
      </header>
      <main>
        <div className="teacher-heading">
          <div>
            <p className="access-kicker">
              {ur ? "استاد کی جگہ" : "Teacher workspace"}
            </p>
            <h1>
              {ur
                ? "ایک اچھا سبق یہاں سے شروع ہوتا ہے۔"
                : "A great lesson starts here."}
            </h1>
            <p>
              {ur
                ? "اپنی کلاس بنائیں اور طلبہ کو مصنوعی ذہانت سیکھنے میں مدد دیں۔"
                : "Set up your classroom and help your students discover AI."}
            </p>
          </div>
          <button className="access-primary" onClick={onCourse}>
            {ur ? "کورس کھولیں" : "Open course"}{" "}
            <span aria-hidden="true">→</span>
          </button>
        </div>
        <aside className="teacher-banner">
          <span aria-hidden="true">📖</span>
          <strong>
            {ur ? "تجسس جگانے کے لیے تیار ہیں؟" : "Ready to inspire curiosity?"}
          </strong>
          <span>
            {ur
              ? "اپنی کلاس کے ساتھ انٹرایکٹو اسباق اور عملی سرگرمیاں آزمائیں۔"
              : "Explore interactive lessons and hands-on activities with your class."}
          </span>
        </aside>
        <div className="teacher-grid">
          <form
            className="access-card teacher-classroom"
            onSubmit={(event) => {
              event.preventDefault();
              save();
            }}
          >
            <h2>
              <span className="teacher-school" aria-hidden="true">
                🏫
              </span>
              {ur ? "آپ کی کلاس" : "Your classroom"}
            </h2>
            <label>
              {ur ? "کلاس کا نام" : "Class name"}
              <input
                value={name}
                maxLength={50}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <div className="teacher-code-field">
              <label htmlFor="teacher-class-code">
                {ur ? "کلاس کوڈ" : "Class code"}
              </label>
              <div className="teacher-code">
                <input
                  id="teacher-class-code"
                  aria-describedby="teacher-code-help"
                  value={code}
                  maxLength={12}
                  dir="ltr"
                  onChange={(event) =>
                    setCode(event.target.value.toUpperCase())
                  }
                />
                <button
                  type="button"
                  className="teacher-outline"
                  onClick={copyClassCode}
                  disabled={code.trim() !== group.code}
                >
                  {ur ? "کاپی کریں" : "Copy"}
                </button>
              </div>
              <small id="teacher-code-help">
                {ur
                  ? "یہ کوڈ طلبہ کو دیں تاکہ وہ کلاس میں شامل ہو سکیں۔"
                  : "Share this code so students can join your class."}
              </small>
            </div>
            <button className="access-primary" type="submit">
              {ur ? "تبدیلیاں محفوظ کریں" : "Save changes"}
            </button>
            <p className="teacher-local">
              {ur
                ? "کلاس کی تفصیلات اس ڈیوائس پر محفوظ ہیں۔"
                : "Classroom details are saved on this device."}
            </p>
            {message && <p role="status">{message}</p>}
          </form>
          <section className="access-card teacher-roster">
            <h2>
              {ur ? "آپ کے طلبہ" : "Your students"}{" "}
              <span className="teacher-count">{students.length}</span>
            </h2>
            <p>
              {ur
                ? "آپ کے ساتھ سیکھنے والے تمام طلبہ ایک جگہ۔"
                : "Everyone learning with you, in one place."}
            </p>
            {students.length ? (
              <ul className="teacher-students">
                {students.map((student) => (
                  <li key={student.id}>
                    <strong>{student.name}</strong>
                    <span>{student.id}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="teacher-empty">
                <div className="teacher-profiles" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <h3>
                  {ur
                    ? "آپ کی کلاس اپنے پہلے طالب علم کے لیے تیار ہے"
                    : "Your classroom is ready for its first student"}
                </h3>
                <p>
                  {ur
                    ? "طلبہ سے کہیں کہ طالب علم منتخب کریں اور کلاس کوڈ درج کریں۔"
                    : "Ask students to choose Student and enter your class code."}
                </p>
                <button className="teacher-outline" onClick={copyClassCode}>
                  {ur ? "کلاس کوڈ کاپی کریں" : "Copy class code"}
                </button>
              </div>
            )}
            <p className="teacher-tip">
              {ur
                ? "مشورہ: سبق شروع کرنے سے پہلے کلاس کوڈ دکھائیں۔"
                : "Tip: Display your class code before starting a lesson."}
            </p>
          </section>
        </div>
        <footer>
          {ur
            ? "سیکھیں۔ آزمائیں۔ دریافت کریں۔"
            : "Learn. Experiment. Discover."}
        </footer>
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
