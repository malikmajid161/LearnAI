import { StudentPasswordHelp } from "./StudentPasswordHelp";
import { forgetTeacher } from "./teacher-connection";
import type { SchoolHostAPI } from "./school-host-types";
import { PasswordVisibilityButton } from "./PasswordVisibilityButton";
import { TeacherPicker } from "./TeacherPicker";
// Student and teacher sign-in used when the app is connected to a school server. Owner: Majid.
import { useEffect, useState } from "react";
import {
  checkClassCode,
  formatClassCode,
  checkLoginCode,
  checkPassword,
  checkServerAddress,
  checkStudentId,
} from "@learnai/progress/validate";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { hasProfiles, unlockApproved, rememberApproved } from "./approved-profile";
import { type AccessSession } from "./preview-access";
import {
  changePassword,
  connectServer,
  registerStudent,
  saveServer,
  serverIsFixed,
  ServerError,
  staffSignIn,
  studentSignIn,
  selectedTeacher,
  studentApproval,
} from "./school-server";

const val = (c: { ok: boolean; value?: string }) =>
  c.ok && c.value ? c.value : "";
type Mode = "student" | "register" | "staff" | "change";

export function SchoolSignIn({
  onEnter,
  onDisconnect,
  initialRole = "student",
  onChooseTeacher,
  needsSchool = false,
}: {
  onEnter: (session: AccessSession) => void;
  onDisconnect: () => void;
  initialRole?: "student" | "teacher";
  onChooseTeacher?: () => void;
  needsSchool?: boolean;
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [mode, setMode] = useState<Mode>(
      initialRole === "teacher" ? "staff" : "student",
    ),
    [classCode, setClassCode] = useState(""),
    [studentId, setStudentId] = useState(""),
    [code, setCode] = useState(() => {
      try {
        return sessionStorage.getItem("learnai.teacher-login-id") || "";
      } catch {
        return "";
      }
    }),
    [password, setPassword] = useState(""),
    [again, setAgain] = useState(""),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [showPassword, setShowPassword] = useState(false),
    [pending, setPending] = useState<AccessSession | null>(null),
    [busy, setBusy] = useState(false);
  const teacher = selectedTeacher();
  const [finding, setFinding] = useState(false);
  const [useCode, setUseCode] = useState(false);
  const [studentName, setStudentName] = useState("");
  const quick = mode === "student" && !useCode && hasProfiles();
  const [schoolConnected, setSchoolConnected] = useState(false);
  const [waiting, setWaiting] = useState<null | {
    classCode: string;
    id: string;
    password: string;
    teacherName: string;
  }>(null);
  const [waitError, setWaitError] = useState("");
  useEffect(() => {
    if (!waiting) return;
    let live = true;
    let timer: number | undefined;
    async function check() {
      try {
        const approval = await studentApproval(
          waiting!.classCode,
          waiting!.id,
          waiting!.password,
        );
        if (!live) return;
        if (approval.approvalState === "rejected") {
          setWaitError(
            t(
              "Your teacher declined this request. Ask them before trying again.",
              "استاد نے یہ درخواست قبول نہیں کی۔ دوبارہ کوشش سے پہلے ان سے پوچھیں۔",
            ),
          );
          return;
        }
        if (approval.approvalState === "pending") {
          setWaitError("");
          timer = window.setTimeout(check, 5000);
          return;
        }
        const answer = await studentSignIn(
          waiting!.classCode,
          waiting!.id,
          waiting!.password,
        );
        if (live) onEnter(answer.session);
      } catch (e) {
        if (!live) return;
        if (e instanceof ServerError && e.reason === "join-declined") {
          setWaitError(
            t(
              "Your teacher declined this request. Ask them before trying again.",
              "استاد نے یہ درخواست قبول نہیں کی۔ دوبارہ کوشش سے پہلے ان سے پوچھیں۔",
            ),
          );
          return;
        }
        if (!(e instanceof ServerError && e.reason === "approval-pending"))
          setWaitError(
            t(
              "Connection interrupted. Keep this page open; we will retry.",
              "رابطہ ٹوٹ گیا۔ صفحہ کھلا رکھیں؛ دوبارہ کوشش ہوگی۔",
            ),
          );
        else setWaitError("");
        timer = window.setTimeout(check, 5000);
      }
    }
    void check();
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [waiting]);

  const passwordProblem = (value: string) => {
    const checked = checkPassword(value);
    if (checked.ok) return "";
    return {
      empty: t("Type your password.", "اپنا پاس ورڈ لکھیں۔"),
      short: t(
        "A password needs at least 6 characters.",
        "پاس ورڈ میں کم از کم ۶ حروف یا نمبر ہونے چاہئیں۔",
      ),
      long: t("That password is too long.", "پاس ورڈ بہت لمبا ہے۔"),
    }[checked.error];
  };
  const classProblem = () => {
    const c = checkClassCode(classCode);
    if (c.ok) return "";
    return c.error === "empty"
      ? t(
          "Type the class code your teacher gave you.",
          "استاد کا دیا ہوا کلاس کوڈ لکھیں۔",
        )
      : t(
          "The class code has 8 letters and numbers. It looks like K7M2-Q9XB.",
          "کلاس کوڈ میں ۸ حروف اور نمبر ہوتے ہیں۔ یہ ایسا ہوتا ہے: K7M2-Q9XB",
        );
  };
  const idProblem = () => {
    const c = checkStudentId(studentId);
    if (c.ok) return "";
    return c.error === "empty"
      ? t("Type your Student ID.", "اپنا اسٹوڈنٹ آئی ڈی لکھیں۔")
      : t(
          "A Student ID uses letters and numbers only, 2 to 30 long.",
          "اسٹوڈنٹ آئی ڈی میں صرف حروف اور نمبر ہوتے ہیں، ۲ سے ۳۰ تک۔",
        );
  };
  const reason = (e: unknown) => {
    if (!(e instanceof ServerError))
      return t(
        "Something went wrong. Try again.",
        "کچھ غلط ہو گیا۔ دوبارہ کوشش کریں۔",
      );
    if (e.status === 429)
      return t(
        `Too many wrong tries. Wait ${e.retryAfter || 30} seconds, then try again.`,
        `بہت بار غلط کوشش ہوئی۔ ${e.retryAfter || 30} سیکنڈ انتظار کریں، پھر دوبارہ کوشش کریں۔`,
      );
    return (
      (
        {
          "wrong-code-or-pin": t(
            "The class code, Student ID or password is not correct.",
            "کلاس کوڈ، اسٹوڈنٹ آئی ڈی یا پاس ورڈ درست نہیں ہے۔",
          ),
          "invalid-class-code": t(
            "That class code is not correct. Check it with your teacher.",
            "یہ کلاس کوڈ درست نہیں۔ استاد سے پوچھیں۔",
          ),
          "registration-closed": t(
            "Your teacher has closed joining for this class.",
            "استاد نے اس کلاس میں شمولیت بند کر دی ہے۔",
          ),
          "approval-pending": t(
            "Your join request is waiting for your teacher's acceptance.",
            "آپ کی شمولیت کی درخواست استاد کی منظوری کی منتظر ہے۔",
          ),
          "join-declined": t(
            "Your teacher declined this request. Ask your teacher.",
            "استاد نے یہ درخواست قبول نہیں کی۔ ان سے پوچھیں۔",
          ),
          "class-belongs-to-another-teacher": t(
            "This class code belongs to another teacher. Go back and choose the right teacher, or check the code.",
            "یہ کلاس کوڈ دوسرے استاد کا ہے۔ واپس جا کر درست استاد چنیں یا کوڈ دیکھیں۔",
          ),
          "student-id-taken": t(
            "That Student ID is already used in this class. Choose another.",
            "یہ اسٹوڈنٹ آئی ڈی اس کلاس میں پہلے سے ہے۔ دوسرا چنیں۔",
          ),
          "password-too-short": t(
            "A password needs at least 6 characters.",
            "پاس ورڈ میں کم از کم ۶ حروف یا نمبر ہونے چاہئیں۔",
          ),
        } as Record<string, string>
      )[e.reason] ??
      (e.status === 0 || e.status >= 500
        ? t(
            "Could not reach the school server. Check the Wi-Fi or ask your teacher.",
            "اسکول کے server سے رابطہ نہیں ہو سکا۔ وائی فائی دیکھیں یا استاد سے پوچھیں۔",
          )
        : t(
            "That did not work. Check what you typed.",
            "یہ نہیں ہو سکا۔ جو لکھا ہے اسے دیکھیں۔",
          ))
    );
  };

  const [lockDeadline, setLockDeadline] = useState(0);
  const [lockRemaining, setLockRemaining] = useState(0);
  useEffect(() => {
    const tick = () =>
      setLockRemaining(
        Math.max(0, Math.ceil((lockDeadline - Date.now()) / 1000)),
      );
    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [lockDeadline]);
  useEffect(() => {
    setLockDeadline(0);
    setLockRemaining(0);
  }, [mode, classCode, studentId, code]);
  async function submit(connectedNow = false) {
    if (busy || lockDeadline > Date.now()) return;
    setError("");
    setNotice("");
    let problem = "";
    if (quick) {
      setBusy(true);
      try {
        const session = await unlockApproved(studentId, password);
        if (session === "ambiguous") {
          setError(t("Shared name. Enter your Student ID instead.", "ایک ہی نام کے کئی طلبہ ہیں۔ اپنی اسٹوڈنٹ آئی ڈی لکھیں۔"));
        } else if (session) onEnter(session);
        else setError(t("Check your name and password, or use your class code.", "نام اور پاس ورڈ چیک کریں یا کلاس کوڈ استعمال کریں۔"));
      } catch {
        setError(t("Use your class code to sign in.", "کلاس کوڈ کے ساتھ سائن اِن کریں۔"));
      } finally { setBusy(false); }
      return;
    }
    if (mode === "student" || mode === "register")
      problem = classProblem() || idProblem();
    if (mode === "staff") {
      const c = checkLoginCode(code);
      if (!c.ok && !/^[a-z][a-z0-9_]{2,29}$/i.test(code.trim()))
        problem = t(
          "Enter the Teacher ID you chose when creating your account, or your existing login code.",
          "اکاؤنٹ بناتے وقت چنا ہوا استاد آئی ڈی یا اپنا موجودہ لاگ اِن کوڈ لکھیں۔",
        );
    }
    problem ||= passwordProblem(password);
    if (
      !problem &&
      (mode === "register" || mode === "change") &&
      password !== again
    )
      problem = t(
        "The two passwords are not the same.",
        "دونوں پاس ورڈ ایک جیسے نہیں ہیں۔",
      );
    if (problem) return setError(problem);
    setBusy(true);
    try {
      if (!schoolConnected && !connectedNow && needsSchool && (mode === "student" || mode === "register")) {
        setFinding(true);
        return;
      }
      if (mode === "change" && pending) {
        await changePassword(pending, password);
        if (pending.role === "student" && classCode && studentId)
          await rememberApproved(pending, val(checkClassCode(classCode)), val(checkStudentId(studentId)), password).catch(() => {});
        return onEnter(pending);
      }
      if (mode === "register") {
        const registered = await registerStudent(
          val(checkClassCode(classCode)),
          val(checkStudentId(studentId)),
          password,
          selectedTeacher()?.id,
          studentName.trim(),
        );
        if (registered.approvalPending)
          setWaiting({
            classCode: val(checkClassCode(classCode)),
            id: val(checkStudentId(studentId)),
            password,
            teacherName: registered.teacherName || selectedTeacher()?.name || "",
          });
        setMode("student");
        setUseCode(true);
        setPassword("");
        setAgain("");
        setNotice(
          t(
            "You have joined the class. Now sign in.",
            "آپ کلاس میں شامل ہو گئے۔ اب سائن اِن کریں۔",
          ),
        );
      } else {
        const result =
          mode === "student"
            ? await studentSignIn(
                val(checkClassCode(classCode)),
                val(checkStudentId(studentId)),
                password,
              )
            : await staffSignIn(code.trim(), password);
        if (result.mustChange) {
          setPending(result.session);
          setMode("change");
          setPassword("");
          setAgain("");
          setNotice(
            t(
              "Your teacher reset your password. Choose a new one.",
              "استاد نے آپ کا پاس ورڈ بدل دیا ہے۔ نیا پاس ورڈ چنیں۔",
            ),
          );
        } else onEnter(result.session);
      }
    } catch (e) {
      if (e instanceof ServerError && e.status === 429) {
        const seconds = e.retryAfter || 30;
        setLockDeadline(Date.now() + seconds * 1000);
        setLockRemaining(seconds);
        setError("");
      } else if (e instanceof ServerError && e.reason === "approval-pending" && mode === "student") {
        setWaiting({ classCode: val(checkClassCode(classCode)), id: val(checkStudentId(studentId)), password, teacherName: teacher?.name ?? "" });
      } else if (e instanceof ServerError && e.status === 0 && mode === "student") {
        setError(reason(e));
        setFinding(true);
      } else {
        setError(reason(e));
      }
    } finally {
      setBusy(false);
    }
  }

  const titles: Record<Mode, [string, string]> = {
    student: ["Sign in to your class", "اپنی کلاس میں سائن اِن کریں"],
    register: ["Create account", "اپنی کلاس میں شامل ہوں"],
    staff: ["Teacher sign in", "استاد کا سائن اِن"],
    change: ["Choose a new password", "نیا پاس ورڈ چنیں"],
  };
  if (waiting)
    return (
      <section className="student-approval-wait">
        <h1>{t("Waiting for your teacher", "استاد کی منظوری کا انتظار")}</h1>
        <p>{waiting.teacherName}</p>
        <p>
          {t(
            "Your request was sent. Ask your teacher to press Accept beside your Student ID. Keep this page open; your class opens automatically after acceptance.",
            "آپ کی درخواست بھیج دی گئی۔ استاد سے کہیں کہ آپ کے اسٹوڈنٹ آئی ڈی کے سامنے قبول کریں دبائیں۔ یہ صفحہ کھلا رکھیں؛ منظوری کے بعد کلاس خود کھل جائے گی۔",
          )}
        </p>
        <p>
          <strong>
            {t("Student ID", "اسٹوڈنٹ آئی ڈی")}: {waiting.id}
          </strong>
        </p>
        <p role="status">
          {waitError || t("Waiting for acceptance…", "منظوری کا انتظار ہے…")}
        </p>
        <button
          type="button"
          onClick={() => {
            setWaiting(null);
            setWaitError("");
          }}
        >
          {t("Back to sign in", "سائن اِن پر واپس جائیں")}
        </button>
      </section>
    );
  const field = (
    label: string,
    value: string,
    set: (v: string) => void,
    extra: Record<string, unknown> = {},
  ) => (
    <label
      className={extra.maxLength === 64 ? "access-secret-field" : undefined}
    >
      {label}
      <input
        required
        value={value}
        dir="ltr"
        autoComplete="off"
        onChange={(e) => set(e.target.value)}
        {...extra}
      />
      {extra.maxLength === 64 && (
        <PasswordVisibilityButton
          visible={showPassword}
          onChange={setShowPassword}
        />
      )}
    </label>
  );
  if (finding) return (
    <>
      <h1>{t("Find my school", "میرا اسکول تلاش کریں")}</h1>
      <ConnectSchool retrySearch onConnected={() => {
        setSchoolConnected(true);
        setFinding(false);
        void submit(true);
      }} />
      <button type="button" className="access-server-link" onClick={() => setFinding(false)}>
        {t("Back", "واپس")}
      </button>
    </>
  );
  return (
    <>
      <h1>{t(...titles[mode])}</h1>
      {!quick && mode !== "staff" && teacher && (
        <p className="access-hint">
          {t("Selected teacher", "منتخب استاد")}:{" "}
          <strong>{teacher.name}</strong>
        </p>
      )}
      {!quick && mode !== "staff" && onChooseTeacher && (
        <button
          type="button"
          className="access-server-link"
          onClick={() => {
            saveServer("");
            forgetTeacher();
            onChooseTeacher();
          }}
        >
          {teacher ? t("Choose another teacher", "دوسرا استاد منتخب کریں") : t("Find my school / teacher", "میرا اسکول / استاد تلاش کریں")}
        </button>
      )}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        {(mode === "student" || mode === "register") && (
          <>
            {!quick && field(
              t("Class code", "کلاس کوڈ"),
              classCode,
              (v) => setClassCode(formatClassCode(v)),
              { maxLength: 12, placeholder: "e.g. K7M2-Q9XB" },
            )}
            {quick ? field(t("Name or Student ID", "نام یا اسٹوڈنٹ آئی ڈی"), studentId, setStudentId, { maxLength: 80, dir: "auto" })
              : field(t("Student ID", "اسٹوڈنٹ آئی ڈی"), studentId, setStudentId, {
              maxLength: 30,
              placeholder: "e.g. student01",
            })}
            {mode === "register" && field(t("Name", "نام"), studentName, setStudentName, { maxLength: 80, dir: "auto", required: false })}
          </>
        )}
        {mode === "staff" &&
          field(
            t("Teacher ID or login code", "استاد آئی ڈی یا لاگ اِن کوڈ"),
            code,
            setCode,
            { maxLength: 30, placeholder: "e.g. sir_ali" },
          )}
        {mode === "staff" && (
          <p className="access-hint">
            {t(
              "Use the Teacher ID and password you chose on your teacher laptop. Students use a separate class code.",
              "استاد والے لیپ ٹاپ پر چنا ہوا استاد آئی ڈی اور پاس ورڈ لکھیں۔ طلبہ الگ کلاس کوڈ استعمال کرتے ہیں۔",
            )}
          </p>
        )}
        {field(
          mode === "change"
            ? t("New password", "نیا پاس ورڈ")
            : t("Password", "پاس ورڈ"),
          password,
          setPassword,
          {
            type: showPassword ? "text" : "password",
            maxLength: 64,
            placeholder: "••••••",
          },
        )}
        {mode === "student" && <StudentPasswordHelp />}
        {(mode === "register" || mode === "change") &&
          field(
            t("Type the password again", "پاس ورڈ دوبارہ لکھیں"),
            again,
            setAgain,
            {
              type: showPassword ? "text" : "password",
              maxLength: 64,
              placeholder: "••••••",
            },
          )}

        {mode === "register" && (
          <p className="access-hint">
            {t(
              "Use at least 6 letters or numbers. Remember it: your teacher can reset it if you forget.",
              "کم از کم ۶ حروف یا نمبر رکھیں۔ بھول جائیں تو استاد نیا پاس ورڈ دے سکتا ہے۔",
            )}
          </p>
        )}
        {notice && (
          <p className="access-hint" role="status">
            {notice}
          </p>
        )}
        {lockRemaining > 0 && (
          <p className="access-error" role="status">
            {t(
              `Try again in ${lockRemaining} seconds.`,
              `${lockRemaining} سیکنڈ بعد دوبارہ کوشش کریں۔`,
            )}
          </p>
        )}
        {error && (
          <p className="access-error" role="alert">
            {error}
          </p>
        )}
        <button
          className="access-primary"
          type="submit"
          disabled={busy || lockRemaining > 0}
        >
          {busy
            ? t("Please wait…", "انتظار کریں…")
            : mode === "register"
              ? t("Join class", "کلاس میں شامل ہوں")
              : mode === "change"
                ? t("Save password", "پاس ورڈ محفوظ کریں")
                : t("Sign in", "سائن اِن کریں")}
          <span aria-hidden="true">→</span>
        </button>
      </form>
      {mode === "student" && hasProfiles() && (
        <button type="button" className="access-server-link" onClick={() => {
          setUseCode(!useCode); setPassword(""); setStudentId(""); setError("");
        }}>
          {quick ? t("Use class code", "کلاس کوڈ استعمال کریں") : t("Sign in by name", "نام سے سائن اِن کریں")}
        </button>
      )}
      {mode === "student" && (
        <button
          type="button"
          className="access-server-link"
          onClick={() => {
            setMode("register");
            setError("");
            setNotice("");
          }}
        >
          {t("Create account", "نئے ہیں؟ اپنی کلاس میں شامل ہوں")}
        </button>
      )}
      {!quick && needsSchool && !schoolConnected && mode === "student" && (
        <button type="button" className="access-server-link" onClick={onDisconnect}>{t("Use an existing offline classroom", "موجودہ آف لائن کلاس استعمال کریں")}</button>
      )}
      {mode !== "change" && (
        <>
          {mode !== "student" && (
            <button
              type="button"
              className="access-server-link"
              onClick={() => {
                setMode("student");
                setError("");
                setNotice("");
              }}
            >
              {t("Student sign in", "طالب علم کا سائن اِن")}
            </button>
          )}
          {mode !== "staff" && (!needsSchool || schoolConnected) && (
            <button
              type="button"
              className="access-server-link"
              onClick={() => {
                setMode("staff");
                setError("");
                setNotice("");
              }}
            >
              {t("Teacher or slip login", "استاد یا پرچی والا لاگ اِن")}
            </button>
          )}
        </>
      )}
      {!serverIsFixed() && !needsSchool && (
        <button
          type="button"
          className="access-server-link"
          onClick={() => {
            saveServer("");
            forgetTeacher();
            onDisconnect();
          }}
        >
          {t(
            "Use this computer without a school server",
            "اسکول server کے بغیر یہی کمپیوٹر استعمال کریں",
          )}
        </button>
      )}
    </>
  );
}

declare global {
  interface Window {
    learnaiDesktop?: {
      groq?: { remember:(input:{key:string;token:string;server:string})=>Promise<{persistent:boolean}> };
      findSchoolServer: () => Promise<string | null>;
      findSchoolServers?: () => Promise<string[]>;
      checkForUpdates?: () => Promise<{ status: string; version?: string }>;
      schoolHost?: SchoolHostAPI;
    };
  }
}

export function ConnectSchool(props: {
  onConnected: () => void;
  autoConnect?: boolean;
  retrySearch?: boolean;
}) {
  return window.learnaiDesktop?.findSchoolServers || !window.learnaiDesktop?.findSchoolServer ? (
    <TeacherPicker onConnected={props.onConnected} autoConnect={props.autoConnect} retrySearch={props.retrySearch} />
  ) : (
    <LegacyConnectSchool {...props} />
  );
}

function LegacyConnectSchool({
  onConnected,
  autoConnect = false,
}: {
  onConnected: () => void;
  autoConnect?: boolean;
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [open, setOpen] = useState(false),
    [url, setUrl] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [looking, setLooking] = useState(Boolean(window.learnaiDesktop)),
    [found, setFound] = useState(""),
    [attempt, setAttempt] = useState(0);
  // The desktop app looks for the school server on this Wi-Fi by itself.
  useEffect(() => {
    const finder = window.learnaiDesktop?.findSchoolServer;
    if (!finder) return;
    let live = true;
    let retry: number | undefined;
    setLooking(true);
    finder()
      .then(async (address) => {
        if (!live || !address) return;
        setFound(address);
        if (autoConnect) {
          await connectServer(address);
          if (live) onConnected();
        }
      })
      .catch(() => {})
      .finally(() => {
        if (live) {
          setLooking(false);
          if (autoConnect)
            retry = window.setTimeout(
              () => setAttempt((value) => value + 1),
              10000,
            );
        }
      });
    return () => {
      live = false;
      window.clearTimeout(retry);
    };
  }, [attempt, autoConnect]);
  async function joinFound() {
    if (busy || !found) return;
    setBusy(true);
    setError("");
    try {
      await connectServer(found);
      onConnected();
    } catch {
      setBusy(false);
      setError(
        t(
          "No LearnAI school server answered at that address.",
          "اس پتے پر LearnAI کا اسکول server نہیں ملا۔",
        ),
      );
    }
  }
  async function connect() {
    if (busy) return;
    setError("");
    const address = checkServerAddress(url);
    if (!address.ok) {
      setError(
        address.error === "empty"
          ? t(
              "Type the address your teacher gave you.",
              "استاد کا دیا ہوا پتہ لکھیں۔",
            )
          : t(
              "That is not an address. It looks like 192.168.1.10:8100",
              "یہ پتہ درست نہیں۔ یہ ایسا ہوتا ہے: 192.168.1.10:8100",
            ),
      );
      return;
    }
    setBusy(true);
    try {
      await connectServer(address.value);
      onConnected();
    } catch {
      setBusy(false);
      setError(
        t(
          "No LearnAI school server answered at that address.",
          "اس پتے پر LearnAI کا اسکول server نہیں ملا۔",
        ),
      );
    }
  }
  if (!open)
    return (
      <>
        {looking && (
          <p role="status" className="access-hint">
            {t(
              "Looking for your school server…",
              "آپ کا اسکول server ڈھونڈ رہے ہیں…",
            )}
          </p>
        )}
        {autoConnect && !looking && (
          <p className="access-hint" role="status">
            {t(
              "Your teacher’s server is not available yet. Stay on the same Wi-Fi and ask your teacher to press Start school server. We will keep looking.",
              "استاد کا سرور ابھی دستیاب نہیں۔ اسی وائی فائی سے جڑیں اور استاد سے اسکول سرور شروع کرنے کو کہیں۔ تلاش خود جاری رہے گی۔",
            )}
          </p>
        )}
        {autoConnect && (
          <button
            type="button"
            className="access-primary"
            disabled={looking}
            onClick={() => setAttempt((value) => value + 1)}
          >
            {t("Find my school again", "میرا اسکول دوبارہ تلاش کریں")}
          </button>
        )}
        {found && !autoConnect && (
          <button
            type="button"
            className="access-primary"
            disabled={busy}
            onClick={() => void joinFound()}
          >
            {t("Connect to my school", "میرے اسکول سے جڑیں")}
          </button>
        )}
        {error && (
          <p className="access-error" role="alert">
            {error}
          </p>
        )}
        <button
          type="button"
          className="access-server-link"
          onClick={() => setOpen(true)}
        >
          {autoConnect
            ? t("More connection options", "رابطے کے مزید طریقے")
            : found
              ? t("Type an address instead", "پتہ خود لکھیں")
              : t("Connect to a school server", "اسکول server سے جڑیں")}
        </button>
      </>
    );
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void connect();
      }}
    >
      <label>
        {t("School server address", "اسکول server کا پتہ")}
        <input
          required
          value={url}
          dir="ltr"
          autoComplete="off"
          placeholder="http://192.168.1.10:8100"
          onChange={(e) => setUrl(e.target.value)}
        />
      </label>
      {error && (
        <p className="access-error" role="alert">
          {error}
        </p>
      )}
      <button className="access-primary" type="submit" disabled={busy}>
        {t("Connect", "جڑیں")}
      </button>
    </form>
  );
}
