import { GroqSetup } from "../training-lab/GroqSetup";
import { SchoolHostStatus } from "./SchoolHostPanel";
import { ClassJoinGuide } from "./ClassJoinGuide";
import { TeacherSettings } from "./TeacherSettings";
import { GrantAccess } from "./GrantAccess";
// Teacher workspace backed by the school server: classes, student slips, live progress. Owner: Majid.
import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "./ConfirmDialog";
import { ClassReport } from "./ClassReport";
import { studentStatus, statusLabel } from "./student-status";
import { StudentDetail, type DetailRow } from "./StudentDetail";
import { chapterLessons, lessonCount } from "./course-progress";
import type { LessonTime } from "./learning-time";
import { checkClassName, checkStudentNames } from "@learnai/progress/validate";
import { BrandLogo } from "../../BrandLogo";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../InterfaceLanguage";
import constants from "../../../../contracts/constants.json";
import type { AccessSession } from "./preview-access";
import {
  ServerError,
  teacherApi,
  type Credentials,
  type ServerClass,
} from "./school-server";
import "./teacher-workspace.css";

export function SchoolTeacherHome({
  session,
  onCourse,
  onLeave,
  onSessionChange,
}: {
  session: AccessSession;
  onCourse: () => void;
  onLeave: () => void;
  onSessionChange: (session: AccessSession) => void;
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const percent = new Intl.NumberFormat(language, { style: "percent" });
  const [classes, setClasses] = useState<ServerClass[]>([]);
  const [selected, setSelected] = useState("");
  const [className, setClassName] = useState("");
  const [grade, setGrade] = useState("9");
  const [otherGrade, setOtherGrade] = useState("");
  const [showClassForm, setShowClassForm] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [progressView, setProgressView] = useState(false);
  const [names, setNames] = useState("");
  const [slips, setSlips] = useState<Credentials[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [ask, setAsk] = useState<null | {
    kind: "clear" | "remove";
    id: string;
    name: string;
  }>(null);

  const fail = useCallback(
    (error: unknown) => {
      if (error instanceof ServerError && error.status === 401)
        return onLeave();
      setMessage(
        language === "ur"
          ? "اسکول server سے رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔"
          : "Could not reach the school server. Try again.",
      );
    },
    [language, onLeave],
  );
  const refresh = useCallback(async () => {
    try {
      setClasses(await teacherApi.classes(session));
    } catch (error) {
      fail(error);
    }
  }, [session, fail]);
  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5_000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const group = classes.find((c) => c.id === selected) ?? classes[0];
  const students =
    group?.students.filter(
      (student) =>
        !student.approvalState || student.approvalState === "approved",
    ) ?? [];
  const averageProgress = students.length
    ? students.reduce((sum, student) => sum + Math.min(1, (student.summary?.lessons ?? 0) /
      Math.max(1, student.summary?.lessonCount || lessonCount)), 0) / students.length
    : 0;
  const requests =
    group?.students.filter(
      (student) =>
        student.approvalState === "pending" ||
        student.approvalState === "rejected",
    ) ?? [];

  const pendingRequests = requests.filter(student => student.approvalState === "pending").length;

  // Login slips exist only on this screen, so warn before a refresh or close loses them.
  const unsavedSlips = slips.length > 0;
  useEffect(() => {
    if (slips.length) document.getElementById("teacher-slips-title")?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [slips]);
  useEffect(() => {
    if (!unsavedSlips) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsavedSlips]);
  function signOut() {
    if (
      unsavedSlips &&
      !window.confirm(
        t(
          "The new codes and PINs on this screen will be lost. Sign out anyway?",
          "اس اسکرین کے نئے کوڈ اور PIN ضائع ہو جائیں گے۔ پھر بھی سائن آؤٹ کریں؟",
        ),
      )
    )
      return;
    onLeave();
  }

  async function act(work: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await work();
      await refresh();
    } catch (error) {
      fail(error);
    }
    setBusy(false);
  }
  const addClass = () => {
    if (busy) return;
    const selectedGrade = (grade === "other" ? otherGrade : grade).trim();
    if (!selectedGrade) {
      setMessage(t("Enter your class or grade.", "اپنی کلاس یا درجہ لکھیں۔"));
      return;
    }
    const checked = checkClassName(
      className.trim() || `Class ${selectedGrade}`,
      classes.map((c) => c.name),
    );
    if (!checked.ok) {
      setMessage(
        {
          empty: t("Type a name for the class.", "کلاس کا نام لکھیں۔"),
          long: t("That class name is too long.", "کلاس کا نام بہت لمبا ہے۔"),
          duplicate: t(
            "You already have a class with that name.",
            "اس نام کی کلاس پہلے سے موجود ہے۔",
          ),
        }[checked.error],
      );
      return;
    }
    void act(async () => {
      const created = await teacherApi.addClass(
        session,
        checked.value,
        selectedGrade,
      );
      setClassName("");
      setShowClassForm(false);
      setSelected(created.id);
    });
  };
  const addStudents = () => {
    if (busy || !group) return;
    const checked = checkStudentNames(
      names,
      group.students.map((s) => s.name),
    );
    if (!checked.ok) {
      setMessage(
        checked.error === "empty"
          ? t(
              "Type at least one student name.",
              "کم از کم ایک طالب علم کا نام لکھیں۔",
            )
          : !("name" in checked)
            ? t(
                "Add up to 200 students at a time.",
                "ایک بار میں زیادہ سے زیادہ ۲۰۰ طلبہ شامل کریں۔",
              )
            : t(
                `"${checked.name}" does not look like a name. Check that line.`,
                `"${checked.name}" نام نہیں لگتا۔ وہ سطر دیکھیں۔`,
              ),
      );
      return;
    }
    if (
      checked.duplicates.length &&
      !window.confirm(
        t(
          `These names are repeated or already in this class: ${checked.duplicates.join(", ")}. Each one gets a separate account. Continue?`,
          `یہ نام دو بار ہیں یا کلاس میں پہلے سے ہیں: ${checked.duplicates.join("، ")}۔ ہر ایک کا الگ اکاؤنٹ بنے گا۔ جاری رکھیں؟`,
        ),
      )
    )
      return;
    void act(async () => {
      const created = await teacherApi.addStudents(
        session,
        group.id,
        checked.names,
      );
      setSlips((previous) => [...previous, ...created]);
      setNames("");
    });
  };
  const reset = (id: string, name: string) => {
    if (
      !window.confirm(
        t(
          `Reset the PIN / password for ${name}? The old password will stop working. Saved progress is kept.`,
          `${name} کا PIN / پاس ورڈ ری سیٹ کریں؟ پرانا پاس ورڈ کام نہیں کرے گا۔ پیش رفت محفوظ رہے گی۔`,
        ),
      )
    )
      return;
    void act(async () => {
      const created = await teacherApi.resetStudent(session, id);
      setOpenId(null);
      setSlips((previous) => [...previous.filter((s) => s.id !== id), created]);
    });
  };
  function runAsk() {
    if (!ask) return;
    const { kind, id, name } = ask;
    setAsk(null);
    void act(async () => {
      if (kind === "remove") {
        await teacherApi.removeStudent(session, id);
        setSlips((previous) => previous.filter((slip) => slip.id !== id));
      } else await teacherApi.clearProgress(session, id);
      setOpenId(null);
      setMessage(
        kind === "remove"
          ? t(`${name} was removed.`, `${name} کو ہٹا دیا گیا۔`)
          : t(
              `Results cleared for ${name}. Their devices will drop the old copy the next time they connect.`,
              `${name} کے نتائج صاف ہو گئے۔ ان کے ڈیوائس اگلی بار جڑنے پر پرانا ریکارڈ ہٹا دیں گے۔`,
            ),
      );
    });
  }
  async function copySlips() {
    try {
      await navigator.clipboard.writeText(
        slips.map((s) => `${s.name}\t${s.code}\t${s.pin}`).join("\n"),
      );
      setMessage(t("Codes copied.", "کوڈ کاپی ہو گئے۔"));
    } catch {
      setMessage(
        t(
          "Select the codes and copy them manually.",
          "کوڈ منتخب کر کے کاپی کریں۔",
        ),
      );
    }
  }

  return (
    <div className="teacher-workspace" dir={language === "ur" ? "rtl" : "ltr"}>
      <aside className="teacher-workspace-sidebar">
        <div className="teacher-workspace-brand">
          <BrandLogo />
        </div>
        <div className="teacher-workspace-profile">
          <span className="teacher-workspace-avatar" aria-hidden="true">
            {Array.from(session.name)[0]}
          </span>
          <div>
            <strong>{session.name}</strong>
            <small>{t("Teacher", "استاد")}</small>
          </div>
          <button type="button" onClick={signOut}>
            {t("Sign out", "سائن آؤٹ")}
          </button>
        </div>
        <nav aria-label={t("My classes", "میری کلاسیں")}>
          <button type="button" onClick={() => { setProgressView(false); setShowClassForm(true); }}>
            ＋ {t("Create class", "کلاس بنائیں")}
          </button>
          {classes.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={item.id === group?.id ? "page" : undefined}
              onClick={() => { setSelected(item.id); setShowClassForm(false); }}
            >
              <span aria-hidden="true">▦</span>
              {item.name}
              {item.grade && (
                <small>
                  {" "}
                  · {t("Class", "کلاس")} {item.grade}
                </small>
              )}
            </button>
          ))}
          {window.learnaiDesktop?.openStudent && session.remote?.server === "http://127.0.0.1:8100" &&
            <button type="button" onClick={() => void window.learnaiDesktop!.openStudent!().catch(() =>
              setMessage(t("Could not open the student browser. Check the school server.", "طالب علم کا براؤزر نہیں کھل سکا۔ سرور چیک کریں۔")))}>
              {t("Open student in browser", "براؤزر میں طالب علم کا صفحہ کھولیں")}
            </button>}
        </nav>
      </aside>
      <div className="teacher-workspace-content">
        <header className="teacher-workspace-top">
          <span>
            {t("My classroom", "میری کلاس")}
            {group && (
              <>
                {" "}
                <span aria-hidden="true">/</span> <strong>{group.name}</strong>
              </>
            )}
          </span>
          <div>
            <InterfaceLanguageSwitch />

            <button type="button" onClick={() => setSettingsOpen(true)}>{t("Settings", "ترتیبات")}</button>
            <button type="button" onClick={onCourse}>
              {t("Open course", "کورس کھولیں")}
            </button>
          </div>
        </header>
        <main>
          {settingsOpen && <TeacherSettings session={session} onClose={() => setSettingsOpen(false)} onSaved={onSessionChange}/>}
          {settingsOpen && <><SchoolHostStatus /><GroqSetup /></>}
          {group && !showClassForm && (
            <nav className="teacher-class-sections" aria-label={t("Class sections", "کلاس کے حصے")}>
              <button type="button" aria-pressed={!progressView} onClick={() => setProgressView(false)}>{t("Class setup", "کلاس کی ترتیب")}
                {pendingRequests > 0 && <span className="teacher-request-count"> {t(`${pendingRequests} pending`, `${pendingRequests} منتظر`)}</span>}
              </button>
              <button type="button" aria-pressed={progressView} onClick={() => setProgressView(true)}>{t("Students & progress", "طلبہ اور پیش رفت")}</button>
            </nav>
          )}
          {!progressView && (!group || showClassForm) && (
            <form
              noValidate
              className="teacher-workspace-settings teacher-class-create"
              onSubmit={(e) => {
                e.preventDefault();
                void addClass();
              }}
            >
              <header className="teacher-class-create-heading">
                <span className="teacher-class-create-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H4z" />
                    <path d="M13 7a3 3 0 0 1 3-3h5v14h-4a4 4 0 0 0-4 3M7 8h3M7 12h3M16 8h2M16 12h2" />
                  </svg>
                </span>
                <div>
                  <h2>
                    {group
                      ? t("Add another class", "ایک اور کلاس بنائیں")
                      : t("Create your first class", "اپنی پہلی کلاس بنائیں")}
                  </h2>
                  <p>
                    {t(
                      "Choose a grade and give your class a name. We will create its joining code for you.",
                      "درجہ چنیں اور اپنی کلاس کا نام رکھیں۔ شمولیت کا کوڈ خود بن جائے گا۔",
                    )}
                  </p>
                </div>
              </header>
              <div className="teacher-class-create-fields">
                <label>
                  {t("Class / grade", "کلاس / درجہ")}
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                  >
                    {Array.from({ length: 10 }, (_, index) => index + 1).map(value =>
                      <option key={value} value={value}>{t(`Class ${value}`, `کلاس ${value}`)}</option>,
                    )}
                    <option value="other">{t("Other", "دوسری")}</option>
                  </select>
                </label>
                {grade === "other" && (
                  <label>
                    {t("Enter class / grade", "کلاس یا درجہ لکھیں")}
                    <input
                      value={otherGrade}
                      maxLength={40}
                      onChange={(e) => setOtherGrade(e.target.value)}
                      placeholder={t("e.g. Class 8", "مثلاً کلاس ۸")}
                    />
                  </label>
                )}
                <label className="teacher-class-create-name">
                  {t(
                    "Section / class name (optional)",
                    "سیکشن / کلاس کا نام (اختیاری)",
                  )}
                  <input
                    value={className}
                    maxLength={80}
                    placeholder={t("e.g. Class 9 A", "مثلاً کلاس ۹ الف")}
                    onChange={(e) => setClassName(e.target.value)}
                  />
                </label>
              </div>
              <footer className="teacher-class-create-footer">
                <p>
                  {t(
                    "Next: share the class code, then accept your students' join requests.",
                    "اگلا مرحلہ: کلاس کوڈ دیں، پھر طلبہ کی شمولیت کی درخواستیں قبول کریں۔",
                  )}
                </p>
                <div>
                  {group && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setShowClassForm(false)}
                    >
                      {t("Cancel", "منسوخ کریں")}
                    </button>
                  )}
                  <button
                    className="teacher-workspace-primary"
                    type="submit"
                    disabled={busy}
                  >
                    {t("Create class", "کلاس بنائیں")}{" "}
                    <span aria-hidden="true">
                      {language === "ur" ? "←" : "→"}
                    </span>
                  </button>
                </div>
              </footer>
            </form>
          )}
          {!showClassForm && <header className="teacher-workspace-heading teacher-class-welcome">
            <div>
              <h1>
                {group?.name ??
                  t("Your classroom starts here", "آپ کی کلاس یہیں سے شروع ہوتی ہے")}
              </h1>
              <p>{progressView ? t("See how your students are learning.", "دیکھیں آپ کے طلبہ کیسے سیکھ رہے ہیں۔") : group ? t("Share your class code. Welcome your students.", "کلاس کوڈ دیں اور اپنے طلبہ کو خوش آمدید کہیں۔") : t("Create a class to invite your students.", "طلبہ کو بلانے کے لیے کلاس بنائیں۔")}</p>
            </div>
            {group && students.length > 0 && (
              <button type="button" onClick={() => setReportOpen(true)}>
                {t("Class report", "کلاس رپورٹ")}
              </button>
            )}
          </header>}
          <p className="teacher-workspace-status" role="status">
            {message}
          </p>
          {!showClassForm && group?.grade && (
            <p className="teacher-class-grade">
              {t("Class / grade", "کلاس / درجہ")}:{" "}
              <strong>{group.grade}</strong>
            </p>
          )}
          {progressView && group && <dl className="teacher-workspace-metrics">
            <div><dt>{t("Students", "طلبہ")}</dt><dd>{students.length}</dd></div>
            <div>
              <dt>{t("Average lesson progress", "اسباق کی اوسط پیش رفت")}</dt>
              <dd>{students.length ? percent.format(averageProgress) : "—"}</dd>
              {students.length > 0 && <progress value={averageProgress} max={1}
                aria-label={t("Average lesson progress", "اسباق کی اوسط پیش رفت")} />}
            </div>
            <div><dt>{t("Assessed students", "جانچ دینے والے طلبہ")}</dt><dd>{students.filter(student => student.summary?.quiz !== null && student.summary?.quiz !== undefined).length}</dd></div>
          </dl>}
          {!progressView && !showClassForm && group && (
            <section
              className="teacher-workspace-roster"
              aria-labelledby="teacher-reg-title"
            >
              <header>
                <div>
                  <h2 id="teacher-reg-title">
                    {t("Invite your class", "اپنی کلاس کو بلائیں")}
                  </h2>
                  <p>
                    {t(
                      "Share this code with students on your Wi-Fi.",
                      "اپنے وائی فائی پر طلبہ کو یہ کوڈ دیں۔",
                    )}
                  </p>
                </div>
              </header>
              <ClassJoinGuide
                key={group.id}
                code={group.registrationCode}
                open={group.registrationOpen}
                className={group.name}
              />
              <div className="teacher-workspace-filters">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void act(async () => {
                      await teacherApi.registration(session, group.id, {
                        open: !group.registrationOpen,
                      });
                    })
                  }
                >
                  {group.registrationOpen
                    ? t("Close joining", "شمولیت بند کریں")
                    : t("Open joining", "شمولیت کھولیں")}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (
                      !window.confirm(
                        t(
                          "Make a new class code? The old code will stop working. Students already in the class are not affected.",
                          "نیا کلاس کوڈ بنائیں؟ پرانا کوڈ کام نہیں کرے گا۔ کلاس کے موجودہ طلبہ پر اثر نہیں پڑے گا۔",
                        ),
                      )
                    )
                      return;
                    void act(async () => {
                      await teacherApi.registration(session, group.id, {
                        regenerate: true,
                      });
                    });
                  }}
                >
                  {t("New class code", "نیا کلاس کوڈ")}
                </button>
              </div>
            </section>
          )}
          {!progressView && !showClassForm && group && (
            <GrantAccess session={session} classId={group.id} students={students.map(({ id, name }) => ({ id, name }))} />
          )}
          {!progressView && !showClassForm && group && (
            <section
              className="teacher-workspace-roster teacher-join-requests"
              aria-labelledby="join-requests-title"
              data-has-pending={pendingRequests > 0}
            >
              <h2 id="join-requests-title">
                {t("Class join requests", "کلاس میں شمولیت کی درخواستیں")} (
                {requests.length})
              </h2>
              <p role="status">
                {pendingRequests
                  ? t(`${pendingRequests} waiting for your approval.`, `${pendingRequests} درخواستیں منظوری کی منتظر ہیں۔`)
                  : t("No requests waiting for approval.", "کوئی درخواست منظوری کی منتظر نہیں۔")}
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => void refresh()}
              >
                {t("Refresh requests", "درخواستیں تازہ کریں")}
              </button>
              {requests.map((student) => (
                <div className="teacher-join-request" key={student.id} data-pending={student.approvalState === "pending"}>
                  <strong>
                    {student.name} {student.studentId && student.studentId !== student.name && <small>({student.studentId})</small>}{" "}
                    {student.approvalState === "rejected"
                      ? t("· Declined", "· مسترد شدہ")
                      : t("· Waiting", "· منتظر")}
                  </strong>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void act(() =>
                        teacherApi
                          .approve(session, student.id, true)
                          .then(() => {}),
                      )
                    }
                  >
                    {t("Accept", "قبول کریں")}
                  </button>
                  <button
                    type="button"
                    disabled={busy || student.approvalState === "rejected"}
                    onClick={() =>
                      void act(() =>
                        teacherApi
                          .approve(session, student.id, false)
                          .then(() => {}),
                      )
                    }
                  >
                    {t("Decline", "مسترد کریں")}
                  </button>
                </div>
              ))}
            </section>
          )}

          {slips.length > 0 && (
            <section
              className="teacher-workspace-roster"
              aria-labelledby="teacher-slips-title"
            >
              <header>
                <div>
                  <h2 id="teacher-slips-title">
                    {t("New login slips", "نئی لاگ اِن پرچیاں")}
                  </h2>
                  <p>
                    {t(
                      "Give each student their code and PIN now. They cannot be shown again.",
                      "ہر طالب علم کو اس کا کوڈ اور PIN ابھی دیں۔ یہ دوبارہ نہیں دکھائے جا سکتے۔",
                    )}
                  </p>
                </div>
                <div className="teacher-workspace-filters">
                  <button type="button" onClick={copySlips}>
                    {t("Copy all", "سب کاپی کریں")}
                  </button>
                  <button type="button" onClick={() => setSlips([])}>
                    {t("I have saved them", "میں نے محفوظ کر لیے")}
                  </button>
                </div>
              </header>
              <div className="teacher-workspace-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">{t("Student", "طالب علم")}</th>
                      <th scope="col">{t("Login code", "لاگ اِن کوڈ")}</th>
                      <th scope="col">PIN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slips.map((s) => (
                      <tr key={s.id}>
                        <th scope="row">{s.name}</th>
                        <td>
                          <bdi data-testid="slip-code">{s.code}</bdi>
                        </td>
                        <td>
                          <bdi data-testid="slip-pin">{s.pin}</bdi>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {!showClassForm && group && (
            <section
              className="teacher-workspace-roster"
              aria-labelledby="teacher-roster-title"
            >
              <header>
                <div>
                  <h2 id="teacher-roster-title">
                    {t("Student roster", "طلبہ کی فہرست")}
                  </h2>
                  <p>
                    {t(
                      "Results from every device your students use",
                      "طلبہ کے ہر ڈیوائس سے آنے والے نتائج",
                    )}
                  </p>
                </div>
              </header>
              {students.length ? (
                <div className="teacher-workspace-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">{t("Student", "طالب علم")}</th>
                        <th scope="col">{t("Lessons", "اسباق")}</th>
                        <th scope="col">{t("Activities", "سرگرمیاں")}</th>
                        <th scope="col">{t("Latest quiz", "تازہ کوئز")}</th>
                        <th scope="col">{t("Status", "حالت")}</th>
                        <th scope="col">{t("Login", "لاگ اِن")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map(({ id, name, summary }) => {
                        const quiz = summary?.quiz ?? null;
                        const status = studentStatus(
                          summary?.lessons ?? 0,
                          summary?.activities ?? 0,
                          quiz,
                          constants.PASS_THRESHOLD,
                        );
                        return (
                          <tr key={id}>
                            <th scope="row">
                              <button
                                type="button"
                                className="teacher-workspace-person-button"
                                aria-label={t(
                                  `Open details for ${name}`,
                                  `${name} کی تفصیل کھولیں`,
                                )}
                                onClick={() => setOpenId(id)}
                              >
                                {name}
                              </button>
                            </th>
                            <td>
                              {summary ? (
                                <bdi>
                                  {summary.lessons}/{summary.lessonCount}
                                </bdi>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td>{summary?.activities ?? "—"}</td>
                            <td>
                              {quiz === null ? "—" : percent.format(quiz)}
                            </td>
                            <td>
                              <span
                                className="teacher-workspace-badge"
                                data-status={status}
                              >
                                {statusLabel(status, t)}
                              </span>
                              {summary?.help?.length ? (
                                <span
                                  className="teacher-workspace-badge"
                                  data-status="attention"
                                >
                                  {t("Needs help: chapter", "مدد چاہیے: باب")}{" "}
                                  <bdi>{summary.help.join(", ")}</bdi>
                                </span>
                              ) : null}
                            </td>
                            <td>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => reset(id, name)}
                              >
                                {t("Reset PIN / password", "PIN / پاس ورڈ ری سیٹ کریں")}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="teacher-workspace-empty">
                  {t(
                    "No accepted students yet. Share the class code, then accept their requests above.",
                    "ابھی کوئی منظور شدہ طالب علم نہیں۔ کلاس کوڈ دیں، پھر اوپر ان کی درخواستیں قبول کریں۔",
                  )}
                </p>
              )}
            </section>
          )}
          {group &&
            openId &&
            (() => {
              const st = group.students.find((x) => x.id === openId);
              if (!st) return null;
              const times = st.summary?.time ?? {};
              const asTime = (v?: number[]): LessonTime | undefined =>
                v
                  ? {
                      watched: v[0],
                      active: v[1],
                      idle: v[2],
                      away: v[3],
                      touches: v[4],
                      last: 0,
                    }
                  : undefined;
              const rows: DetailRow[] = chapterLessons.flat().map((lesson) => ({
                lesson,
                done: null,
                time: asTime(times[lesson]),
              }));
              return (
                <StudentDetail
                  name={st.name}
                  id={st.id}
                  rows={rows}
                  activities={st.summary?.activities ?? 0}
                  quiz={st.summary?.quiz ?? null}
                  lastActive={(st.summary?.lastActive ?? 0) * 1000}
                  doneCount={st.summary?.lessons ?? 0}
                  onClose={() => setOpenId(null)}
                  actions={
                    <>
                      {!st.linked && <>
                      <button type="button" disabled={busy} onClick={() => reset(st.id, st.name)}>{t("Reset PIN / password", "PIN / پاس ورڈ ری سیٹ کریں")}</button>
                      <button
                        type="button"
                        className="teacher-danger-outline"
                        disabled={busy}
                        onClick={() =>
                          setAsk({ kind: "clear", id: st.id, name: st.name })
                        }
                      >
                        {t(
                          "Clear this student's results",
                          "اس طالب علم کے نتائج صاف کریں",
                        )}
                      </button>
                      </>}
                      <button
                        type="button"
                        className="teacher-danger-outline"
                        disabled={busy}
                        onClick={() =>
                          setAsk({ kind: "remove", id: st.id, name: st.name })
                        }
                      >
                        {t("Remove student", "طالب علم ہٹائیں")}
                      </button>
                    </>
                  }
                  t={t}
                />
              );
            })()}
          {reportOpen && group && (
            <ClassReport
              className={group.name}
              language={language}
              t={t}
              onClose={() => setReportOpen(false)}
              rows={students.map((x) => ({
                name: x.name,
                lessons: x.summary?.lessons ?? 0,
                lessonCount: x.summary?.lessonCount || lessonCount,
                activities: x.summary?.activities ?? 0,
                quiz: x.summary?.quiz ?? null,
              }))}
            />
          )}
          {ask && (
            <ConfirmDialog
              danger
              title={
                ask.kind === "remove"
                  ? t("Remove this student?", "اس طالب علم کو ہٹائیں؟")
                  : t(
                      "Clear this student's results?",
                      "اس طالب علم کے نتائج صاف کریں؟",
                    )
              }
              body={
                ask.kind === "remove"
                  ? group?.students.find(s => s.id === ask.id)?.linked
                    ? t("Only this class membership will be removed. The account and progress will remain.", "صرف اس کلاس کی رکنیت ختم ہو گی۔ اکاؤنٹ اور پیش رفت محفوظ رہیں گے۔")
                    : t(
                      `${ask.name} and all their results are deleted from the school server. Their login stops working. This cannot be undone.`,
                      `${ask.name} اور اس کے تمام نتائج سرور سے مٹ جائیں گے اور لاگ اِن بند ہو جائے گا۔ یہ واپس نہیں ہو سکتا۔`,
                    )
                  : t(
                      `Lessons, activities, quiz results and time spent for ${ask.name} are erased on the server and on every device. This cannot be undone.`,
                      `${ask.name} کے سبق، سرگرمیاں، کوئز اور وقت سرور اور ہر ڈیوائس سے مٹ جائیں گے۔ یہ واپس نہیں ہو سکتا۔`,
                    )
              }
              confirmLabel={t("Yes, delete", "ہاں، مٹا دیں")}
              cancelLabel={t("Cancel", "منسوخ کریں")}
              onConfirm={runAsk}
              onCancel={() => setAsk(null)}
            />
          )}
          {!progressView && !showClassForm && group && (
            <details className="teacher-optional-enrolment">
              <summary>
                {t(
                  "Optional: create student accounts yourself",
                  "اختیاری: طلبہ کے اکاؤنٹ خود بنائیں",
                )}
              </summary>
              <p>{t("Students normally choose their own password and ask to join. Use this only when you need to issue a login slip yourself.", "عام طور پر طلبہ اپنا پاس ورڈ چن کر شمولیت کی درخواست بھیجتے ہیں۔ یہ صرف تب استعمال کریں جب آپ خود لاگ اِن پرچی دینا چاہیں۔")}</p>
              <form
                noValidate
                className="teacher-workspace-settings"
                onSubmit={(e) => {
                  e.preventDefault();
                  void addStudents();
                }}
              >
                <label>
                  {t(
                    "Add students (one name per line)",
                    "طلبہ شامل کریں (ہر سطر میں ایک نام)",
                  )}
                  <textarea
                    required
                    rows={5}
                    value={names}
                    onChange={(e) => setNames(e.target.value)}
                  />
                </label>
                <button
                  className="teacher-workspace-primary"
                  type="submit"
                  disabled={busy}
                >
                  {t("Create login codes", "لاگ اِن کوڈ بنائیں")}
                </button>
              </form>
            </details>
          )}
        </main>
      </div>
    </div>
  );
}
