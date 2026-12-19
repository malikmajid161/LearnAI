// Access entry implementation. Owner: Majid.
import { useEffect, useState } from "react";
import studioRobot from "../../assets/learnai-robot-studio-clean.webp";
import "./studio-sign-in.css";
import { BrandLogo } from "../../BrandLogo";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../InterfaceLanguage";
import {
  joinClass,
  joinLockedSeconds,
  readClass,
  type AccessRole,
  type AccessSession,
} from "./preview-access";
import {
  hasTeacherPin,
  lockedSeconds,
  setTeacherPin,
  verifyTeacherPin,
} from "./teacher-pin";
import { checkPin } from "@learnai/progress/validate";
import { ConnectSchool, SchoolSignIn } from "./SchoolSignIn";
import { PinInput } from "./PinInput";
import { readServer, saveServer } from "./school-server";
import "./access.css";

const entryPlaceholders = {
  studentId: { en: "Enter your school ID", ur: "اپنی اسکول آئی ڈی درج کریں" },
  classCode: { en: "Enter unique code", ur: "منفرد کوڈ درج کریں" },
};

const teacherModes = ["create", "signIn"] as const;
type TeacherMode = (typeof teacherModes)[number];

const teacherAccessText = {
  create: { en: "Create PIN", ur: "PIN بنائیں" },
  signIn: { en: "Sign in", ur: "سائن اِن کریں" },
  group: { en: "Teacher access options", ur: "استاد کی رسائی کے اختیارات" },
  heading: { en: "Teacher access", ur: "استاد کا ورک اسپیس کھولیں" },
  createAndContinue: { en: "Create PIN and continue", ur: "PIN بنا کر آگے بڑھیں" },
  alreadySet: {
    en: "A teacher PIN is already set on this device. Choose Sign in.",
    ur: "اس ڈیوائس پر استاد کا PIN پہلے سے موجود ہے۔ سائن اِن کریں۔",
  },
  needsSetup: {
    en: "Create a teacher PIN on this device first.",
    ur: "پہلے اس ڈیوائس پر استاد کا PIN بنائیں۔",
  },
  error: {
    en: "Could not open the teacher workspace. Please try again.",
    ur: "استاد کا ورک اسپیس نہیں کھل سکا۔ دوبارہ کوشش کریں۔",
  },
};

/** Access Entry at this module boundary. */
export function AccessEntry({
  onEnter,
}: {
  onEnter: (session: AccessSession) => void;
}) {
  const { language } = useInterfaceLanguage(),
    ur = language === "ur";
  const [role, setRole] = useState<AccessRole>("student"),
    [showPin, setShowPin] = useState(false),
    [showRepeatPin, setShowRepeatPin] = useState(false),
    [id, setId] = useState(""),
    [name, setName] = useState(""),
    [code, setCode] = useState(""),
    [error, setError] = useState(""),
    [pin, setPin] = useState(""),
    [pin2, setPin2] = useState("");
  const [teacherMode, setTeacherMode] = useState<TeacherMode>(
    () => (hasTeacherPin() ? "signIn" : "create"),
  );
  const [teacherBusy, setTeacherBusy] = useState(false);
  const [errorField, setErrorField] = useState<"id" | "code" | null>(null);
  const [server, setServer] = useState(readServer);
  // Opened from the school server's own web address: connect to it without asking.
  useEffect(() => {
    if (server || !/^https?:$/.test(window.location.protocol)) return;
    const origin = window.location.origin;
    fetch(`${origin}/health`)
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        if (body?.ok === true) {
          saveServer(origin);
          setServer(origin);
        }
      })
      .catch(() => {});
  }, [server]);
  const group = readClass();
  const creatingPin = teacherMode === "create";
  const teacherPinExists = hasTeacherPin();
  const teacherModeReady = creatingPin ? !teacherPinExists : teacherPinExists;
  const teacherModeHint = teacherAccessText[
    creatingPin ? "alreadySet" : "needsSetup"
  ][language];

  function selectTeacherMode(mode: TeacherMode) {
    if (mode === teacherMode) return;
    setTeacherMode(mode);
    setPin("");
    setPin2("");
    setShowPin(false);
    setShowRepeatPin(false);
    setError("");
  }

  async function enterTeacher() {
    const pinExists = hasTeacherPin();
    if (creatingPin ? pinExists : !pinExists) return setError(teacherModeHint);
    const fail = (en: string, urdu: string) => setError(ur ? urdu : en);
    const checked = checkPin(pin);
    if (!checked.ok)
      return fail(
        checked.error === "empty"
          ? "Enter your teacher PIN."
          : checked.error === "digits"
            ? "The PIN uses digits only."
            : "The PIN has exactly 6 digits.",
        checked.error === "empty"
          ? "اپنا استاد PIN درج کریں۔"
          : checked.error === "digits"
            ? "PIN میں صرف ہندسے ہوتے ہیں۔"
            : "PIN میں بالکل ۶ ہندسے ہوتے ہیں۔",
      );
    if (creatingPin) {
      if (pin2.trim() !== pin.trim())
        return fail(
          "The two PINs do not match.",
          "دونوں PIN ایک جیسے نہیں ہیں۔",
        );
      const created = await setTeacherPin(checked.value, { onlyIfUnset: true });
      if (!created) return setError(teacherAccessText.alreadySet[language]);
    } else {
      const wait = lockedSeconds();
      if (wait)
        return fail(
          `Too many wrong PINs. Try again in ${wait} seconds.`,
          `بہت زیادہ غلط PIN۔ ${wait} سیکنڈ بعد کوشش کریں۔`,
        );
      const result = await verifyTeacherPin(checked.value);
      if (result === "unset")
        return setError(teacherAccessText.needsSetup[language]);
      if (result === "locked")
        return fail(
          "Too many wrong PINs. Wait one minute, then try again.",
          "بہت زیادہ غلط PIN۔ ایک منٹ انتظار کریں۔",
        );
      if (result !== "ok")
        return fail("That PIN is not correct.", "PIN درست نہیں ہے۔");
    }
    onEnter({
      role: "teacher",
      id: "local-teacher",
      name: name.trim() || group.teacher,
      classId: group.id,
    });
  }
  async function enter() {
    if (teacherBusy) return;
    setError("");
    setErrorField(null);
    if (role === "teacher") {
      setTeacherBusy(true);
      try {
        await enterTeacher();
      } catch {
        setError(teacherAccessText.error[language]);
      } finally {
        setTeacherBusy(false);
      }
      return;
    }
    try {
      onEnter(joinClass(id, name, code));
    } catch (e) {
      setErrorField(
        e instanceof Error && e.message === "student-id" ? "id" : "code",
      );
      if (e instanceof Error && e.message === "locked") {
        const s = joinLockedSeconds();
        return setError(
          ur
            ? `بہت زیادہ غلط کوڈ۔ ${s} سیکنڈ بعد دوبارہ کوشش کریں۔`
            : `Too many wrong codes. Try again in ${s} seconds.`,
        );
      }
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
          {server ? (
            <SchoolSignIn
              onEnter={onEnter}
              onDisconnect={() => setServer("")}
            />
          ) : (
            <>
              <h1>
                {role === "student"
                  ? ur
                    ? "اپنی کلاس میں شامل ہوں"
                    : "Join your class"
                  : teacherAccessText.heading[language]}
              </h1>
              <p>
                {role === "student"
                  ? ur
                    ? "اپنے استاد کی دی ہوئی تفصیلات درج کریں۔"
                    : "Enter the details your teacher gave you."
                  : ur
                    ? "اپنی کلاس اور طلبہ کی پیش رفت دیکھیں۔"
                    : "Manage your classroom and view student progress."}
              </p>
              <div
                className="access-roles"
                role="group"
                aria-label={ur ? "کردار" : "Role"}
              >
                {(["student", "teacher"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={role === value}
                    disabled={teacherBusy}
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
              {role === "teacher" && (
                <div
                  className="access-roles access-teacher-modes"
                  role="group"
                  aria-label={teacherAccessText.group[language]}
                >
                  {teacherModes.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={teacherMode === mode}
                      disabled={teacherBusy}
                      onClick={() => selectTeacherMode(mode)}
                    >
                      {teacherAccessText[mode][language]}
                    </button>
                  ))}
                </div>
              )}
              {role === "teacher" && !teacherModeReady && (
                <p className="access-teacher-note" role="status">
                  {teacherModeHint}
                </p>
              )}
              <form
                hidden={role === "teacher" && !teacherModeReady}
                onSubmit={(e) => {
                  e.preventDefault();
                  void enter();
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
                        aria-describedby={
                          errorField === "id" ? "access-form-error" : undefined
                        }
                        value={id}
                        maxLength={24}
                        onChange={(e) => setId(e.target.value)}
                        autoComplete="off"
                        dir="ltr"
                        placeholder={entryPlaceholders.studentId[language]}
                      />
                    </label>
                    <label>
                      {ur ? "کلاس کوڈ" : "Class code"}
                      <input
                        required
                        aria-invalid={errorField === "code" || undefined}
                        aria-describedby={
                          errorField === "code"
                            ? "access-form-error"
                            : undefined
                        }
                        value={code}
                        maxLength={12}
                        onChange={(e) => setCode(e.target.value.toUpperCase())}
                        autoComplete="off"
                        dir="ltr"
                        placeholder={entryPlaceholders.classCode[language]}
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
                  <>
                    <PinInput
                      label={
                        !creatingPin
                          ? ur
                            ? "استاد PIN"
                            : "Teacher PIN"
                          : ur
                            ? "نیا استاد PIN بنائیں (۶ ہندسے)"
                            : "Create a teacher PIN (6 digits)"
                      }
                      required
                      maxLength={6}
                      placeholder="••••••"
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      visible={showPin}
                      onVisibilityChange={setShowPin}
                    />
                    {creatingPin && (
                      <PinInput
                        label={ur ? "PIN دوبارہ لکھیں" : "Repeat the PIN"}
                        required
                        maxLength={6}
                        placeholder="••••••"
                        value={pin2}
                        onChange={(e) => setPin2(e.target.value)}
                        visible={showRepeatPin}
                        onVisibilityChange={setShowRepeatPin}
                      />
                    )}
                    <div className="access-teacher-note">
                      {!creatingPin
                        ? ur
                          ? "طلبہ استاد کے ورک اسپیس میں نہیں جا سکتے۔ PIN صرف اس کمپیوٹر پر محفوظ ہے۔"
                          : "Students cannot open the teacher workspace without the PIN. It is saved on this computer only."
                        : ur
                          ? "یہ PIN یاد رکھیں۔ اسی سے آپ کا ورک اسپیس اور طلبہ کا ریکارڈ محفوظ رہے گا۔"
                          : "Remember this PIN. It protects your workspace and your students' records."}
                    </div>
                  </>
                )}
                {error && (
                  <p
                    id="access-form-error"
                    className="access-error"
                    role="alert"
                  >
                    {error}
                  </p>
                )}
                <button
                  className="access-primary"
                  type="submit"
                  disabled={teacherBusy}
                >
                  {role === "student"
                    ? ur
                      ? "طالب علم کے طور پر جاری رکھیں"
                      : "Join class"
                    : teacherAccessText[creatingPin ? "createAndContinue" : "signIn"][language]}
                  <span aria-hidden="true">→</span>
                </button>
              </form>
              <ConnectSchool onConnected={() => setServer(readServer())} />
            </>
          )}
        </section>
        <section className="studio-sign-in-art">
          <img src={studioRobot} alt="" width="1280" height="720" />
          <div>
            <p>
              {ur ? "اے آئی سیکھنے کی آپ کی جگہ" : "YOUR AI LEARNING SPACE"}
            </p>
            <h2>
              {ur
                ? "آسان قدموں سے اے آئی سیکھیں۔"
                : "Discover AI, one step at a time."}
            </h2>
            <p>
              {ur
                ? "آسان اسباق دیکھیں۔ خود سرگرمیاں کریں۔ مختصر کوئز سے اپنی سمجھ جانچیں اور اپنی پیش رفت دیکھیں۔"
                : "Watch simple lessons. Try hands-on activities. Take a short quiz, and see your progress grow."}
            </p>
            <small className="studio-role-summary">
              {ur
                ? "طلبہ خود آزما کر سیکھتے ہیں۔ اساتذہ ان کی پیش رفت دیکھتے ہیں۔"
                : "Students learn by doing. Teachers follow their progress."}
            </small>
          </div>
          <ol
            className="studio-learning-steps"
            aria-label={ur ? "سیکھنے کا طریقہ" : "How you will learn"}
          >
            <li>
              <span>1</span>
              {ur ? "سمجھیں" : "Learn"}
            </li>
            <li>
              <span>2</span>
              {ur ? "آزمائیں" : "Try"}
            </li>
            <li>
              <span>3</span>
              {ur ? "جانچیں" : "Check"}
            </li>
          </ol>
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
            {session.remote
              ? ur
                ? "سائن آؤٹ"
                : "Sign out"
              : ur
                ? "کردار تبدیل کریں"
                : "Switch role"}
          </button>
        </section>
      )}
    </aside>
  );
}
