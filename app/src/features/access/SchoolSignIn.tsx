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
  previewClass, type ClassPreview,
  readServer,
  listPublicTeachers,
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
  const [preview, setPreview] = useState<ClassPreview | null>(null);
  const checkingClass = mode === "register" && !preview;
  const [studentName, setStudentName] = useState("");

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
        if (!live) return;
        if (answer.mustChange) {
          setWaiting(null);
          setClassCode(answer.classCode || waiting!.classCode);
          setPending(answer.session);
          setMode("change");
          setPassword("");
          setAgain("");
        } else onEnter(answer.session);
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
          "ambiguous-student-id": t("More than one account uses this ID. Enter your original class code.", "یہ آئی ڈی ایک سے زیادہ اکاؤنٹس میں ہے۔ اپنی اصل کلاس کا کوڈ درج کریں۔"),
          "unknown-student-id": t(
            "Student ID not found. Check the ID or join a class first.",
            "اسٹوڈنٹ آئی ڈی نہیں ملی۔ آئی ڈی چیک کریں یا پہلے کلاس میں شامل ہوں۔",
          ),
          "incorrect-password": t(
            "The password is incorrect. Try again.",
            "پاس ورڈ درست نہیں ہے۔ دوبارہ کوشش کریں۔",
          ),
          "wrong-code-or-pin": mode === "staff" ? t(
            "Check your Teacher ID and password.",
            "اپنی ٹیچر آئی ڈی یا لاگ اِن کوڈ اور پاس ورڈ چیک کریں۔",
          ) : t(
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
            "This Student ID is taken. Sign in to join another class, or choose a different ID.",
            "یہ آئی ڈی پہلے سے موجود ہے۔ دوسری کلاس کے لیے سائن اِن کریں یا نئی آئی ڈی چنیں۔",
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
    if (mode === "register" || (mode === "student" && useCode)) problem = classProblem();
    if (!checkingClass && (mode === "student" || mode === "register")) problem ||= idProblem();
    if (mode === "register" && preview && !studentName.trim())
      problem ||= t("Enter your full name.", "اپنا پورا نام لکھیں۔");
    if (mode === "staff") {
      const c = checkLoginCode(code);
      if (!c.ok && !/^[a-z][a-z0-9_]{2,29}$/i.test(code.trim()))
        problem = t(
          "Enter the Teacher ID you chose when creating your account.",
          "اکاؤنٹ بناتے وقت چنی ہوئی ٹیچر آئی ڈی لکھیں۔",
        );
    }
    if (!checkingClass) problem ||= passwordProblem(password);
    if (
      !problem &&
      (mode === "change") &&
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
        const host = window.learnaiDesktop?.schoolHost;
        const local = !teacher && host && await host.status().then(state => state.running).catch(() => false);
        if (local) saveServer("http://127.0.0.1:8100");
        const known = local || teacher && await listPublicTeachers(teacher.server)
          .then(rows => rows.some(row => row.id === teacher.id)).catch(() => false);
        if (known) {
          setSchoolConnected(true);
        } else {
          if (mode === "student" && !useCode && hasProfiles()) {
            const saved = await unlockApproved(studentId, password, teacher?.server);
            if (saved && saved !== "ambiguous") return onEnter(saved);
          }
          setFinding(true);
          return;
        }
      }
      if (checkingClass) {
        setPreview(await previewClass(val(checkClassCode(classCode))));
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
          preview?.teacherId,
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
        setClassCode("");
        setUseCode(false);
        setPassword("");
        setAgain("");
        if (!registered.approvalPending) setNotice(
          t(
            "You have joined the class. Now sign in.",
            "آپ کلاس میں شامل ہو گئے۔ اب سائن اِن کریں۔",
          ),
        );
      } else {
        const result =
          mode === "student"
            ? await studentSignIn(
                useCode ? val(checkClassCode(classCode)) : "",
                val(checkStudentId(studentId)),
                password,
              )
            : await staffSignIn(code.trim(), password);
        if (result.mustChange) {
          if (result.classCode) setClassCode(result.classCode);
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
        setWaiting({ classCode: useCode ? val(checkClassCode(classCode)) : "", id: val(checkStudentId(studentId)), password, teacherName: teacher?.name ?? "" });
      } else if (e instanceof ServerError && e.status === 0 && mode === "student") {
        if (!useCode && hasProfiles()) {
          const saved = await unlockApproved(studentId, password, readServer());
          if (saved && saved !== "ambiguous") return onEnter(saved);
        }
        setError(reason(e));
        setFinding(true);
      } else {
        if (e instanceof ServerError && e.reason === "ambiguous-student-id") setUseCode(true);
        setError(reason(e));
      }
    } finally {
      setBusy(false);
    }
  }

  const titles: Record<Mode, [string, string]> = {
    student: ["Sign in to your class", "اپنی کلاس میں سائن اِن کریں"],
    register: ["Join a class", "اپنی کلاس میں شامل ہوں"],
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
            setPassword("");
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
      <ConnectSchool autoConnect={checkingClass || !!teacher} retrySearch onConnected={() => {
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
      {!needsSchool && mode !== "change" && <div className="access-roles" role="group" aria-label={t("Role","کردار")}>
        {(["student","staff"] as const).map(role => <button key={role} type="button"
          aria-pressed={role === "staff" ? mode === "staff" : mode !== "staff"}
          disabled={busy} onClick={() => {
            setMode(role); setPassword(""); setError(""); setNotice(""); setShowPassword(false);
            setClassCode(""); setPreview(null); setUseCode(false);
          }}>{role === "staff" ? t("Teacher","استاد") : t("Student","طالب علم")}</button>)}
      </div>}
      <h1>{t(...titles[mode])}</h1>
      {mode === "student" && teacher && (
        <p className="access-hint">
          {t("Selected teacher", "منتخب استاد")}:{" "}
          <strong>{teacher.name}</strong>
        </p>
      )}
      {mode === "student" && teacher && (onChooseTeacher || needsSchool) && (
        <button
          type="button"
          className="access-server-link"
          onClick={() => {
            saveServer("");
            forgetTeacher();
            setSchoolConnected(false); setPassword(""); setError("");
            onChooseTeacher?.();
          }}
        >
          {t("Choose another teacher", "دوسرا استاد منتخب کریں")}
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
            {(checkingClass || (mode === "student" && useCode)) && field(
              t("Class code", "کلاس کوڈ"), classCode, (v) => setClassCode(formatClassCode(v)),
              { maxLength: 12, placeholder: "e.g. K7M2-Q9XB", disabled: busy },
            )}
            {mode === "register" && preview && <>
              <div className="access-hint" role="status">
                <strong>{preview.name}</strong> · {preview.grade} · {preview.teacher}
                <button type="button" className="access-server-link" disabled={busy}
                  onClick={() => { setPreview(null); setError(""); }}>{t("Change class","کلاس تبدیل کریں")}</button>
              </div>
              {field(t("Full name", "پورا نام"), studentName, setStudentName, { maxLength: 80, dir: "auto" })}
            </>}
            {!checkingClass && field(t("Student ID", "اسٹوڈنٹ آئی ڈی"), studentId, setStudentId, {
              maxLength: 30, placeholder: "e.g. student01", autoComplete: "username",
            })}
          </>
        )}
        {mode === "staff" &&
          field(
            t("Teacher ID", "استاد آئی ڈی"),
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
        {!checkingClass && field(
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
        {(mode === "change") &&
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

        {mode === "register" && preview && (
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
              ? checkingClass ? t("Continue", "جاری رکھیں") : t("Request to join", "درخواست بھیجیں")
              : mode === "change"
                ? t("Save password", "پاس ورڈ محفوظ کریں")
                : t("Sign in", "سائن اِن کریں")}
          <span aria-hidden="true">→</span>
        </button>
      </form>
      {mode === "student" && (
        <button
          type="button"
          className="access-server-link" disabled={busy}
          onClick={() => {
            setPreview(null); setUseCode(false); setPassword(""); setClassCode("");
            setMode("register");
            setError("");
            setNotice("");
          }}
        >
          {needsSchool && !window.learnaiDesktop ? t("Create account", "اکاؤنٹ بنائیں") : t("New student? Join a class", "نئے ہیں؟ اپنی کلاس میں شامل ہوں")}
        </button>
      )}
      {needsSchool && !schoolConnected && mode === "student" && (
        <details className="access-password-help">
          <summary>{t("Other sign-in options","سائن اِن کے دوسرے طریقے")}</summary>
          <button type="button" className="access-server-link" onClick={onDisconnect}>{t("Use an existing offline classroom", "موجودہ آف لائن کلاس استعمال کریں")}</button>
        </details>
      )}
      {mode === "register" && <button type="button" disabled={busy} className="access-server-link"
        onClick={() => { setMode("student"); setPassword(""); setError(""); setNotice(""); setClassCode(""); }}>
        {t("Back to sign in","سائن اِن پر واپس جائیں")}
      </button>}
      {!serverIsFixed() && !needsSchool && mode === "student" && window.learnaiDesktop && (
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
      openStudent?: () => Promise<void>;
      startTrainingService?: () => Promise<boolean>;
      findSchoolServer: () => Promise<string | null>;
      findSchoolServers?: () => Promise<string[]>;
      onUpdateProgress?: (callback: (update: { state: "downloading" | "ready" | "retrying"; progress: number }) => void) => () => void;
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
