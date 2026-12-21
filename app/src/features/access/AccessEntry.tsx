import { StudentClasses } from "./StudentClasses";
import { StudentPasswordHelp } from "./StudentPasswordHelp";
import { PUBLIC_WEB } from "./public-web";
import { SchoolHostPanel } from "./SchoolHostPanel";
import { PasswordVisibilityButton } from "./PasswordVisibilityButton";
// Access entry implementation. Owner: Majid.
import { useEffect, useState, type ReactNode } from "react";
import studioRobot from "../../assets/learnai-robot-studio-clean.webp";
import "./studio-sign-in.css";
import { BrandLogo } from "../../BrandLogo";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../InterfaceLanguage";
import {
  joinLockedSeconds,
  LocalAuthError,
  PASSWORD_MIN,
  registerLocalStudent,
  signInLocalStudent,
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
import { checkPin, formatClassCode } from "@learnai/progress/validate";
import { ConnectSchool, SchoolSignIn } from "./SchoolSignIn";
import { readServer, saveServer } from "./school-server";
import "./access.css";
/** Access Entry at this module boundary. */
export function AccessEntry({
  onEnter,
  publicActions,
}: {
  onEnter: (session: AccessSession) => void;
  publicActions?: ReactNode;
}) {
  const { language } = useInterfaceLanguage(),
    ur = language === "ur";
  const [role, setRole] = useState<AccessRole>("student"),
    [showPin, setShowPin] = useState(false),
    [id, setId] = useState(""),
    [name, setName] = useState(""),
    [code, setCode] = useState(""),
    [error, setError] = useState(""),
    [pin, setPin] = useState(""),
    [pin2, setPin2] = useState(""),
    [mode, setMode] = useState<"signin" | "join">("signin"),
    [pw, setPw] = useState(""),
    [pw2, setPw2] = useState(""),
    [notice, setNotice] = useState("");
  const [errorField, setErrorField] = useState<"id" | "code" | null>(null);
  const [server, setServer] = useState(() => window.learnaiDesktop?.findSchoolServer ? "" : readServer());
  const [hostOpen, setHostOpen] = useState(false);
  const [offline, setOffline] = useState(false);
  const canHost = Boolean(window.learnaiDesktop?.schoolHost);
  const [starting, setStarting] = useState(false);
  async function openTeacher() {
    const api = window.learnaiDesktop?.schoolHost;
    if (!api) return;
    setStarting(true);
    try {
      const state = await api.status();
      if (!state.configured || state.teacherAccountNeeded) return setHostOpen(true);
      const ready = state.running ? state : await api.start();
      if (!ready.running) return setHostOpen(true);
      saveServer("http://127.0.0.1:8100");
      setServer(readServer());
    } catch {
      setHostOpen(true);
    } finally {
      setStarting(false);
    }
  }
  // A teacher's class code belongs to their server. Local accounts require an explicit offline choice.
  const findingSchool = role === "student" && !offline;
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
  async function enterTeacher() {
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
    if (!hasTeacherPin()) {
      if (pin2.trim() !== pin.trim())
        return fail(
          "The two PINs do not match.",
          "دونوں PIN ایک جیسے نہیں ہیں۔",
        );
      await setTeacherPin(checked.value);
    } else {
      const wait = lockedSeconds();
      if (wait)
        return fail(
          `Too many wrong PINs. Try again in ${wait} seconds.`,
          `بہت زیادہ غلط PIN۔ ${wait} سیکنڈ بعد کوشش کریں۔`,
        );
      const result = await verifyTeacherPin(checked.value);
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
    setError("");
    setNotice("");
    setErrorField(null);
    try {
      if (role === "teacher") return await enterTeacher();
      if (PUBLIC_WEB) {
        setOffline(false);
        return;
      }
      if (pw.length < PASSWORD_MIN)
        return setError(
          ur
            ? "پاس ورڈ میں کم از کم ۶ حروف یا نمبر ہونے چاہئیں۔"
            : "A password needs at least 6 characters.",
        );
      if (mode === "join") {
        if (pw !== pw2)
          return setError(
            ur
              ? "دونوں پاس ورڈ ایک جیسے نہیں ہیں۔"
              : "The two passwords are not the same.",
          );
        await registerLocalStudent(code, id, pw, name);
        setMode("signin");
        setPw("");
        setPw2("");
        return setNotice(
          ur
            ? "آپ کلاس میں شامل ہو گئے۔ اب سائن اِن کریں۔"
            : "You have joined the class. Now sign in.",
        );
      }
      onEnter(await signInLocalStudent(code, id, pw));
    } catch (e) {
      const reason = e instanceof LocalAuthError ? e.reason : "";
      setErrorField(
        reason === "student-id"
          ? "id"
          : reason === "class-code" || reason === "locked"
            ? "code"
            : null,
      );
      const secs =
        e instanceof LocalAuthError ? e.seconds : joinLockedSeconds();
      const text: Record<string, [string, string]> = {
        "student-id": [
          "Use 2–30 letters, numbers, dots, underscores or hyphens for the Student ID.",
          "اسٹوڈنٹ آئی ڈی میں ۲ سے ۳۰ انگریزی حروف، اعداد، نقطہ، انڈر اسکور یا ہائفن استعمال کریں۔",
        ],
        "class-code": [
          "This code does not match this computer’s offline class. Choose “Find my school / teacher” to use your teacher’s class code.",
          "یہ کوڈ اس کمپیوٹر کی آف لائن کلاس سے نہیں ملتا۔ استاد کا کلاس کوڈ استعمال کرنے کے لیے “میرا اسکول / استاد تلاش کریں” چنیں۔",
        ],
        locked: [
          `Too many wrong codes. Try again in ${secs} seconds.`,
          `بہت زیادہ غلط کوڈ۔ ${secs} سیکنڈ بعد دوبارہ کوشش کریں۔`,
        ],
        "account-locked": [
          `Too many wrong passwords. Wait ${secs} seconds, then try again.`,
          `بہت بار غلط پاس ورڈ۔ ${secs} سیکنڈ انتظار کریں، پھر دوبارہ کوشش کریں۔`,
        ],
        password: [
          "A password needs at least 6 characters.",
          "پاس ورڈ میں کم از کم ۶ حروف یا نمبر ہونے چاہئیں۔",
        ],
        taken: [
          "That Student ID is already used in this class. Choose another.",
          "یہ اسٹوڈنٹ آئی ڈی اس کلاس میں پہلے سے ہے۔ دوسرا چنیں۔",
        ],
        closed: [
          "Your teacher has closed joining for this class.",
          "استاد نے اس کلاس میں شمولیت بند کر دی ہے۔",
        ],
        wrong: [
          "The class code, Student ID or password is not correct.",
          "کلاس کوڈ، اسٹوڈنٹ آئی ڈی یا پاس ورڈ درست نہیں ہے۔",
        ],
        "no-password": [
          "This ID has no password yet. Choose “New here? Join your class” to set one.",
          "اس آئی ڈی کا ابھی پاس ورڈ نہیں ہے۔ “نئے ہیں؟ اپنی کلاس میں شامل ہوں” سے پاس ورڈ بنائیں۔",
        ],
      };
      const pair = text[reason] ?? [
        "Something went wrong. Try again.",
        "کچھ غلط ہو گیا۔ دوبارہ کوشش کریں۔",
      ];
      setError(ur ? pair[1] : pair[0]);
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
          {starting ? <p role="status">{ur ? "براہ کرم انتظار کریں…" : "Opening teacher sign-in…"}</p> : hostOpen ? <SchoolHostPanel onBack={() => { setHostOpen(false); setRole("student"); }} onReady={session => {
            setHostOpen(false); setServer(readServer()); if (session) onEnter(session);
          }}/> : server ? (
            <SchoolSignIn
              onEnter={onEnter}
              initialRole={role}
                onChooseTeacher={() => { setServer(""); setOffline(false); }}
              onDisconnect={() => { setServer(""); setOffline(true); }}
            />
          ) : (
            <>
              {!findingSchool && <><h1>
                {role === "student"
                  ? mode === "join"
                    ? ur
                      ? "اپنی کلاس میں شامل ہوں"
                      : "Join your class"
                    : ur
                      ? "اپنی کلاس میں سائن اِن کریں"
                      : "Sign in to your class"
                  : ur
                    ? "استاد کا ورک اسپیس کھولیں"
                    : "Teacher sign in"}
              </h1>
              <p>
                {role === "student"
                  ? ur
                    ? "اپنے استاد کی دی ہوئی تفصیلات درج کریں۔"
                    : "Enter the details your teacher gave you."
                  : ur
                    ? "اپنی کلاس اور طلبہ کی پیش رفت دیکھیں۔"
                    : "Manage your classroom and view student progress."}
              </p></>}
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
                      if (value === "teacher" && canHost) void openTeacher();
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
              {role === "teacher" && canHost && <p className="access-hint">{ur ? "اسی لیپ ٹاپ پر سرور شروع کریں، پھر کلاس بنائیں۔ طلبہ اسی وائی فائی سے جڑیں گے۔" : "Start a server on this laptop, then create a class. Students connect on the same Wi-Fi."}</p>}
              {findingSchool ? <SchoolSignIn
                onEnter={onEnter}
                needsSchool
                onDisconnect={() => setOffline(true)}
              /> : <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (role === "teacher" && canHost) setHostOpen(true); else void enter();
                }}
              >
                {((role === "teacher" && !canHost) || mode === "join") && (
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
                )}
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
                        placeholder="e.g. student01"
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
                        onChange={(e) => setCode(formatClassCode(e.target.value))}
                        autoComplete="off"
                        dir="ltr"
                        placeholder="e.g. K7M2-Q9XB"
                      />
                      <small>
                        {ur
                          ? "اپنے استاد کا دیا ہوا کوڈ درج کریں۔"
                          : "Your teacher will share your class code."}
                      </small>
                    </label>
                    <label className="access-secret-field">
                      {ur ? "پاس ورڈ" : "Password"}
                      <input
                        required
                        type={showPin ? "text" : "password"}
                        value={pw}
                        maxLength={64}
                        onChange={(e) => setPw(e.target.value)}
                        autoComplete="off"
                        dir="ltr"
                        placeholder="••••••"
                      />
<PasswordVisibilityButton visible={showPin} onChange={setShowPin} pin={false}/>
                    </label>
                    {mode === "signin" && <StudentPasswordHelp />}
                    {mode === "join" && (
                      <label className="access-secret-field">
                        {ur
                          ? "پاس ورڈ دوبارہ لکھیں"
                          : "Type the password again"}
                        <input
                          required
                          type={showPin ? "text" : "password"}
                          value={pw2}
                          maxLength={64}
                          onChange={(e) => setPw2(e.target.value)}
                          autoComplete="off"
                          dir="ltr"
                          placeholder="••••••"
                        />
<PasswordVisibilityButton visible={showPin} onChange={setShowPin} pin={false}/>
                        <small>
                          {ur
                            ? "کم از کم ۶ حروف یا نمبر۔ بھول جائیں تو استاد نیا پاس ورڈ دے سکتا ہے۔"
                            : "At least 6 letters or numbers. Your teacher can reset it if you forget."}
                        </small>
                      </label>
                    )}
                    
                  </>
                )}
                {role === "teacher" && !canHost && (
                  <>
                    <label className="access-secret-field">
                      {hasTeacherPin()
                        ? ur
                          ? "استاد PIN"
                          : "Teacher PIN"
                        : ur
                          ? "نیا استاد PIN بنائیں (۶ ہندسے)"
                          : "Create a teacher PIN (6 digits)"}
                      <input
                        required
                        type={showPin ? "text" : "password"}
                        inputMode="numeric"
                        maxLength={6}
                        dir="ltr"
                        autoComplete="off"
                        placeholder="••••••"
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                      />
<PasswordVisibilityButton visible={showPin} onChange={setShowPin} pin={true}/>
                    </label>
                    {!hasTeacherPin() && (
                      <label className="access-secret-field">
                        {ur ? "PIN دوبارہ لکھیں" : "Repeat the PIN"}
                        <input
                          required
                          type={showPin ? "text" : "password"}
                          inputMode="numeric"
                          maxLength={6}
                          dir="ltr"
                          autoComplete="off"
                          placeholder="••••••"
                          value={pin2}
                          onChange={(e) => setPin2(e.target.value)}
                        />
<PasswordVisibilityButton visible={showPin} onChange={setShowPin} pin={true}/>
                      </label>
                    )}
                    
                    <div className="access-teacher-note">
                      {hasTeacherPin()
                        ? ur
                          ? "طلبہ استاد کے ورک اسپیس میں نہیں جا سکتے۔ PIN صرف اس کمپیوٹر پر محفوظ ہے۔"
                          : "Students cannot open the teacher workspace without the PIN. It is saved on this computer only."
                        : ur
                          ? "یہ PIN یاد رکھیں۔ اسی سے آپ کا ورک اسپیس اور طلبہ کا ریکارڈ محفوظ رہے گا۔"
                          : "Remember this PIN. It protects your workspace and your students' records."}
                    </div>
                  </>
                )}
                {notice && (
                  <p className="access-hint" role="status">
                    {notice}
                  </p>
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
                <button className="access-primary" type="submit">
                  {ur
                    ? role === "student"
                      ? mode === "join"
                        ? "کلاس میں شامل ہوں"
                        : "سائن اِن کریں"
                      : canHost ? "اسکول سرور شروع کریں" : "استاد کے طور پر جاری رکھیں"
                    : role === "student"
                      ? mode === "join"
                        ? "Join class"
                        : "Sign in"
                      : canHost ? "Start school server" : "Open Teacher Workspace"}
                  <span aria-hidden="true">→</span>
                </button>
              </form>
              {role === "student" && (
                <button
                  type="button"
                  className="access-server-link"
                  onClick={() => {
                    setMode(mode === "join" ? "signin" : "join");
                    setError("");
                    setNotice("");
                  }}
                >
                  {mode === "join"
                    ? ur
                      ? "پہلے سے شامل ہیں؟ سائن اِن کریں"
                      : "Already joined? Sign in"
                    : ur
                      ? "نئے ہیں؟ اپنی کلاس میں شامل ہوں"
                      : "New here? Join your class"}
                </button>
              )}
              <ConnectSchool onConnected={() => setServer(readServer())} />
              </>}
            </>
          )}
          {publicActions}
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
            <small className="studio-role-summary">
              {ur
                ? "طلبہ خود آزما کر سیکھتے ہیں۔ اساتذہ ان کی پیش رفت دیکھتے ہیں۔"
                : "Students learn by doing. Teachers follow their progress."}
            </small>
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
          {session.role === "student" && session.remote && <StudentClasses session={session} />}
          <button onClick={onLeave}>
            {session.remote || session.role === "student"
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
