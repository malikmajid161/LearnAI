import { PasswordVisibilityButton } from "./PasswordVisibilityButton";
import { useEffect, useState } from "react";
import { BrandLogo } from "../../BrandLogo";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../InterfaceLanguage";
import constants from "../../../../contracts/constants.json";
import {
  courseProgress,
  lessonCount,
  resetCourseProgress,
} from "./course-progress";
import { ConfirmDialog } from "./ConfirmDialog";
import { ClassReport } from "./ClassReport";
import { studentStatus, statusLabel } from "./student-status";
import { checkPin, checkStudentNames } from "@learnai/progress/validate";
import {
  addLocalStudents,
  readClass,
  readStudents,
  removeLocalStudent,
  resetLocalPassword,
  saveClass,
  randomClassCode,
  type AccessSession,
  type LocalStudent,
} from "./preview-access";
import { setTeacherPin, verifyTeacherPin } from "./teacher-pin";
import { StudentDetail, type DetailRow } from "./StudentDetail";
import { lessonTimes, onLesson } from "./learning-time";
import { chapterLessons } from "./course-progress";
import { downloadCsv, monthRange, namesFromText } from "./class-export";
import "./teacher-workspace.css";

type View = "overview" | "students" | "quizzes" | "settings";
type Filter = "all" | "on-track" | "attention";
const previewLimit = 5;

export function TeacherHome({
  session,
  onCourse,
  onLeave,
}: {
  session: AccessSession;
  onCourse: () => void;
  onLeave: () => void;
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [group, setGroup] = useState(readClass);
  const [code, setCode] = useState(group.code);
  const [joinOpen, setJoinOpen] = useState(group.open !== false);
  const [showPin, setShowPin] = useState(false);
  const [name, setName] = useState(group.name);
  const [message, setMessage] = useState("");
  const [view, setView] = useState<View>("overview");
  const [filter, setFilter] = useState<Filter>("all");
  const [, refreshRoster] = useState(0);
  const [names, setNames] = useState("");
  const [created, setCreated] = useState<LocalStudent[]>([]);
  const [month, setMonth] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [ask, setAsk] = useState<null | {
    kind: "clear" | "remove" | "all" | "reset";
    id?: string;
  }>(null);
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  useEffect(() => {
    const refresh = () => refreshRoster((version) => version + 1);
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const labels = {
    overview: t("Class dashboard", "کلاس ڈیش بورڈ"),
    students: t("Students", "طلبہ"),
    quizzes: t("Quiz results", "کوئز کے نتائج"),
    settings: t("Classroom settings", "کلاس کی ترتیبات"),
  };
  const filters = {
    all: t("All", "تمام"),
    "on-track": t("On track", "مناسب پیش رفت"),
    attention: t("Needs attention", "توجہ درکار"),
  };
  const number = new Intl.NumberFormat(language);
  const percent = new Intl.NumberFormat(language, { style: "percent" });
  const students = readStudents()
    .filter((student) => student.classId === group.id)
    .map((student) => {
      const progress = courseProgress({ ...student, role: "student" });
      const quiz = progress.latestQuiz?.score;
      return { ...student, progress, quiz };
    });
  const quizzes = students.filter(({ quiz }) => quiz !== undefined);
  const averageProgress = students.length
    ? students.reduce(
        (sum, student) => sum + student.progress.completed.size,
        0,
      ) /
      (students.length * lessonCount)
    : 0;
  const averageQuiz = quizzes.length
    ? quizzes.reduce((sum, student) => sum + (student.quiz ?? 0), 0) /
      quizzes.length
    : undefined;
  const roster = (view === "quizzes" ? quizzes : students).filter(
    ({ quiz }) => {
      if (filter === "all") return true;
      if (quiz === undefined) return false;
      return filter === "on-track"
        ? quiz >= constants.PASS_THRESHOLD
        : quiz < constants.PASS_THRESHOLD;
    },
  );
  const visible = view === "overview" ? roster.slice(0, previewLimit) : roster;

  function selectView(next: View, keepFilter = false) {
    setView(next);
    if (!keepFilter) setFilter("all");
    setMessage("");
  }

  function save() {
    const normalized = code.trim();
    if (!/^[A-Z0-9-]{4,12}$/.test(normalized)) {
      setMessage(
        t(
          "Use 4–12 capital letters, numbers or hyphens.",
          "کوڈ میں ۴ سے ۱۲ انگریزی حروف یا اعداد استعمال کریں۔",
        ),
      );
      return;
    }
    try {
      const next = {
        ...group,
        code: normalized,
        open: joinOpen,
        name: name.trim() || group.name,
        teacher: session.name,
      };
      saveClass(next);
      setGroup(next);
      setName(next.name);
      setCode(next.code);
      setMessage(
        t("Classroom settings saved.", "کلاس کی ترتیبات محفوظ ہو گئیں۔"),
      );
    } catch {
      setMessage(
        t(
          "Could not save right now. Try again.",
          "اس وقت محفوظ نہیں ہو سکا۔ دوبارہ کوشش کریں۔",
        ),
      );
    }
  }

  const stamp = new Date().toISOString().slice(0, 10);
  function exportLogins(list: LocalStudent[]) {
    downloadCsv(`${group.name}-logins-${stamp}.csv`, [
      ["Name", "Student ID", "Class code"],
      ...list.map((s) => [s.name, s.id, group.code]),
    ]);
  }
  function exportResults() {
    const range = monthRange(month);
    const inRange = (at: number) => !range || (at >= range[0] && at < range[1]);
    downloadCsv(`${group.name}-results-${month || "all-time"}.csv`, [
      [
        "Name",
        "Student ID",
        "Lessons completed",
        "Total lessons",
        "Activities",
        "Quizzes taken",
        "Best quiz %",
        "Latest quiz %",
        "Latest quiz date",
        "Status",
        "Minutes on lessons",
        "Engagement %",
      ],
      ...students.map(({ id, name: studentName, progress }) => {
        const taken = progress.quizzes
          .filter((q) => inRange(q.at))
          .sort((a, b) => a.at - b.at);
        const last = taken.at(-1);
        const best = taken.length
          ? Math.max(...taken.map((q) => q.score))
          : undefined;
        const all = Object.values(
          lessonTimes({ classId: group.id, role: "student", id }),
        );
        const spent = all.reduce((n, x) => n + onLesson(x), 0);
        const share = spent
          ? all.reduce((n, x) => n + x.watched + x.active, 0) / spent
          : 0;
        const status = !last
          ? "No quiz"
          : last.score >= constants.PASS_THRESHOLD
            ? "On track"
            : "Needs attention";
        return [
          studentName,
          id,
          progress.completed.size,
          lessonCount,
          progress.activities,
          taken.length,
          best === undefined ? "" : Math.round(best * 100),
          last ? Math.round(last.score * 100) : "",
          last ? new Date(last.at).toISOString().slice(0, 10) : "",
          status,
          Math.round(spent / 60),
          spent ? Math.round(share * 100) : "",
        ];
      }),
    ]);
  }
  async function loadFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 500_000 || !/\.(csv|txt)$/i.test(file.name)) {
      setMessage(
        t(
          "Choose a .csv or .txt file under 500 KB.",
          "۵۰۰ KB سے چھوٹی .csv یا .txt فائل چنیں۔",
        ),
      );
      return;
    }
    const list = namesFromText(await file.text());
    setNames(list.join("\n"));
    setMessage(
      t(
        `${list.length} names loaded. Check them, then press Add students.`,
        `${list.length} نام لوڈ ہوئے۔ دیکھ لیں، پھر "طلبہ شامل کریں" دبائیں۔`,
      ),
    );
  }

  function runAsk() {
    if (!ask) return;
    const mine = readStudents().filter((s) => s.classId === group.id);
    const wipe = (id: string) =>
      resetCourseProgress({ classId: group.id, role: "student", id, name: "" });
    if (ask.kind === "all") {
      mine.forEach((s) => wipe(s.id));
      setMessage(
        t(
          "All results for this class were cleared.",
          "اس کلاس کے تمام نتائج صاف کر دیے گئے۔",
        ),
      );
    } else if (ask.id && ask.kind === "reset") {
      resetLocalPassword(group.id, ask.id);
      setMessage(
        t(
          "Password reset. The student chooses a new one with “New here? Join your class”.",
          "پاس ورڈ ری سیٹ ہو گیا۔ طالب علم “نئے ہیں؟ اپنی کلاس میں شامل ہوں” سے نیا پاس ورڈ بنائے۔",
        ),
      );
    } else if (ask.id) {
      wipe(ask.id);
      if (ask.kind === "remove") removeLocalStudent(group.id, ask.id);
      setMessage(
        ask.kind === "remove"
          ? t("Student removed.", "طالب علم ہٹا دیا گیا۔")
          : t(
              "Results cleared for this student.",
              "اس طالب علم کے نتائج صاف کر دیے گئے۔",
            ),
      );
      setOpenId(null);
    }
    setAsk(null);
    refreshRoster((version) => version + 1);
  }
  function addStudents() {
    const checked = checkStudentNames(
      names,
      readStudents()
        .filter((s) => s.classId === group.id)
        .map((s) => s.name),
    );
    if (!checked.ok) {
      setMessage(
        checked.error === "empty"
          ? t(
              "Type at least one student name.",
              "کم از کم ایک طالب علم کا نام لکھیں۔",
            )
          : checked.error !== "invalid"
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
          `These names are repeated or already in this class: ${checked.duplicates.join(", ")}. Each one gets a separate ID. Continue?`,
          `یہ نام دو بار ہیں یا کلاس میں پہلے سے ہیں: ${checked.duplicates.join("، ")}۔ ہر ایک کی الگ شناخت بنے گی۔ جاری رکھیں؟`,
        ),
      )
    )
      return;
    try {
      setCreated((previous) => [
        ...previous,
        ...addLocalStudents(checked.names),
      ]);
      setNames("");
      refreshRoster((version) => version + 1);
      setMessage(
        t(
          "Students added. Give each student the ID and the class code.",
          "طلبہ شامل ہو گئے۔ ہر طالب علم کو شناخت اور کلاس کوڈ دیں۔",
        ),
      );
    } catch {
      setMessage(
        t(
          "Could not save right now. Try again.",
          "اس وقت محفوظ نہیں ہو سکا۔ دوبارہ کوشش کریں۔",
        ),
      );
    }
  }

  async function changePin(event: { preventDefault(): void }) {
    event.preventDefault();
    const a = checkPin(oldPin),
      b = checkPin(newPin);
    if (!a.ok || !b.ok) {
      setMessage(
        t(
          "Both PINs must be exactly 6 digits.",
          "دونوں PIN میں بالکل ۶ ہندسے ہونے چاہئیں۔",
        ),
      );
      return;
    }
    if ((await verifyTeacherPin(a.value)) !== "ok") {
      setMessage(
        t("The current PIN is not correct.", "موجودہ PIN درست نہیں ہے۔"),
      );
      return;
    }
    await setTeacherPin(b.value);
    setOldPin("");
    setNewPin("");
    setMessage(t("New PIN saved.", "نیا PIN محفوظ ہو گیا۔"));
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(group.code);
      setMessage(t("Class code copied.", "کلاس کوڈ کاپی ہو گیا۔"));
    } catch {
      setMessage(
        t(
          "Select the saved code and copy it manually.",
          "کوڈ منتخب کر کے کاپی کریں۔",
        ),
      );
    }
  }

  function initials(fullName: string) {
    return fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => Array.from(word)[0])
      .join("")
      .toLocaleUpperCase();
  }

  return (
    <div className="teacher-workspace" dir={language === "ur" ? "rtl" : "ltr"}>
      <aside className="teacher-workspace-sidebar">
        <div className="teacher-workspace-brand">
          <BrandLogo />
        </div>
        <nav aria-label={t("Teacher workspace", "استاد کی جگہ")}>
          {(Object.keys(labels) as View[]).map((item) => (
            <button
              key={item}
              type="button"
              aria-current={item === view ? "page" : undefined}
              onClick={() => selectView(item)}
            >
              <span aria-hidden="true">
                {
                  { overview: "▦", students: "◉", quizzes: "✓", settings: "⚙" }[
                    item
                  ]
                }
              </span>
              {labels[item]}
            </button>
          ))}
        </nav>
        <div className="teacher-workspace-profile">
          <span className="teacher-workspace-avatar" aria-hidden="true">
            {initials(session.name)}
          </span>
          <div>
            <strong>{session.name}</strong>
            <small>{t("Teacher", "استاد")}</small>
          </div>
          <button type="button" onClick={onLeave}>
            {t("Switch role", "کردار تبدیل کریں")}
          </button>
        </div>
      </aside>
      <div className="teacher-workspace-content">
        <header className="teacher-workspace-top">
          <span>
            {t("My classroom", "میری کلاس")} <span aria-hidden="true">/</span>{" "}
            <strong>{labels[view]}</strong>
          </span>
          <div>
            <InterfaceLanguageSwitch />
            <button type="button" onClick={onCourse}>
              {t("Open course", "کورس کھولیں")}
            </button>
          </div>
        </header>
        <main>
          {view !== "overview" && (
            <button
              className="teacher-back"
              type="button"
              onClick={() => selectView("overview")}
            >
              <span aria-hidden="true">{language === "ur" ? "→" : "←"}</span>{" "}
              {t("Back to dashboard", "ڈیش بورڈ پر واپس")}
            </button>
          )}
          <header className="teacher-workspace-heading">
            <div>
              <h1>{labels[view]}</h1>
              <p>{group.name}</p>
            </div>
            <div className="teacher-workspace-code">
              <div>
                <span>{t("Class join code", "کلاس میں شمولیت کا کوڈ")}</span>
                <strong dir="ltr">{group.code}</strong>
              </div>
              <button type="button" onClick={copyCode}>
                {t("Copy code", "کوڈ کاپی کریں")}
              </button>
              <button type="button" onClick={() => setReportOpen(true)}>
                {t("Class report", "کلاس رپورٹ")}
              </button>
            </div>
          </header>
          <p className="teacher-workspace-status" role="status">
            {message}
          </p>
          {view === "overview" && (
            <dl className="teacher-workspace-metrics">
              <div>
                <dt>{t("Students enrolled", "درج شدہ طلبہ")}</dt>
                <dd>{number.format(students.length)}</dd>
              </div>
              <div>
                <dt id="teacher-average-progress">
                  {t("Average lesson progress", "اوسط سبق پیش رفت")}
                </dt>
                <dd>{percent.format(averageProgress)}</dd>
                <progress
                  aria-labelledby="teacher-average-progress"
                  value={averageProgress}
                  max={1}
                />
              </div>
              <div>
                <dt>{t("Average latest quiz", "اوسط تازہ کوئز")}</dt>
                <dd>
                  {averageQuiz === undefined
                    ? "—"
                    : percent.format(averageQuiz)}
                </dd>
              </div>
            </dl>
          )}
          {view === "settings" ? (
            <form
              className="teacher-workspace-settings"
              onSubmit={(event) => {
                event.preventDefault();
                save();
              }}
            >
              <label>
                {t("Class name", "کلاس کا نام")}
                <input
                  value={name}
                  maxLength={50}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
              <label>
                {t("Class code", "کلاس کوڈ")}
                <input value={code} dir="ltr" readOnly aria-readonly="true" />
              </label>
              
              <label className="access-show-pin">
                <input
                  type="checkbox"
                  checked={joinOpen}
                  onChange={(event) => setJoinOpen(event.target.checked)}
                />
                {t(
                  "New students can join with the class code",
                  "نئے طلبہ کلاس کوڈ سے شامل ہو سکتے ہیں",
                )}
              </label>
              <button type="button" onClick={() => setCode(randomClassCode())}>
                {t("Make a new random code", "نیا بے ترتیب کوڈ بنائیں")}
              </button>
              <button className="teacher-workspace-primary" type="submit">
                {t("Save changes", "تبدیلیاں محفوظ کریں")}
              </button>
            </form>
          ) : null}
          {view === "settings" && (
            <section className="teacher-workspace-settings teacher-danger-zone">
              <h2>{t("Records", "ریکارڈ")}</h2>
              <p>
                {t(
                  "Clear every student's results in this class. The students stay in the class and can start again.",
                  "کلاس کے ہر طالب علم کے نتائج صاف کریں۔ طلبہ کلاس میں رہتے ہیں اور دوبارہ شروع کر سکتے ہیں۔",
                )}
              </p>
              <button
                type="button"
                className="teacher-danger-outline"
                disabled={students.length === 0}
                onClick={() => setAsk({ kind: "all" })}
              >
                {t(
                  "Clear all results for this class",
                  "اس کلاس کے تمام نتائج صاف کریں",
                )}
              </button>
            </section>
          )}
          {view === "settings" ? (
            <form
              noValidate
              className="teacher-workspace-settings"
              onSubmit={(event) => void changePin(event)}
            >
              <label className="access-secret-field">
                {t("Current teacher PIN", "موجودہ استاد PIN")}
                <input
                  type={showPin ? "text" : "password"}
                  inputMode="numeric"
                  maxLength={6}
                  dir="ltr"
                  autoComplete="off"
                  value={oldPin}
                  onChange={(event) => setOldPin(event.target.value)}
                />
<PasswordVisibilityButton visible={showPin} onChange={setShowPin} pin={true}/>
              </label>
              <label className="access-secret-field">
                {t("New teacher PIN (6 digits)", "نیا استاد PIN (۶ ہندسے)")}
                <input
                  type={showPin ? "text" : "password"}
                  inputMode="numeric"
                  maxLength={6}
                  dir="ltr"
                  autoComplete="off"
                  value={newPin}
                  onChange={(event) => setNewPin(event.target.value)}
                />
<PasswordVisibilityButton visible={showPin} onChange={setShowPin} pin={true}/>
              </label>
              
              <button className="teacher-workspace-primary" type="submit">
                {t("Change PIN", "PIN بدلیں")}
              </button>
            </form>
          ) : (
            <section
              className="teacher-workspace-roster"
              aria-labelledby="teacher-roster-title"
            >
              <header>
                <div>
                  <h2 id="teacher-roster-title">
                    {view === "quizzes"
                      ? labels.quizzes
                      : t("Student roster", "طلبہ کی فہرست")}
                  </h2>
                  <p>
                    {t(
                      "Results saved on this device",
                      "اس ڈیوائس پر محفوظ نتائج",
                    )}
                  </p>
                </div>
                {students.length > 0 && (
                  <div
                    className="teacher-workspace-filters"
                    role="group"
                    aria-label={t(
                      "Filter students by quiz result",
                      "کوئز کے نتیجے کے لحاظ سے طلبہ چھانٹیں",
                    )}
                  >
                    {(Object.keys(filters) as Filter[]).map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={filter === item}
                        onClick={() => setFilter(item)}
                      >
                        {filters[item]}
                      </button>
                    ))}
                    {view === "overview" && roster.length > previewLimit && (
                      <button
                        type="button"
                        onClick={() => selectView("students", true)}
                      >
                        {t("View all", "سب دیکھیں")}
                      </button>
                    )}
                  </div>
                )}
              </header>
              {visible.length ? (
                <div
                  className="teacher-workspace-table-wrap"
                  role="region"
                  aria-labelledby="teacher-roster-title"
                  tabIndex={0}
                >
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">{t("Student", "طالب علم")}</th>
                        <th scope="col">
                          {t("Lesson progress", "سبق کی پیش رفت")}
                        </th>
                        <th scope="col">{t("Activities", "سرگرمیاں")}</th>
                        <th scope="col">{t("Latest quiz", "تازہ کوئز")}</th>
                        <th scope="col">{t("Status", "حالت")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map(
                        ({ id, name: studentName, progress, quiz }) => {
                          const status = studentStatus(
                            progress.completed.size,
                            progress.activities,
                            quiz,
                            constants.PASS_THRESHOLD,
                          );
                          return (
                            <tr key={id}>
                              <th scope="row">
                                <div className="teacher-workspace-person">
                                  <span
                                    className="teacher-workspace-avatar"
                                    aria-hidden="true"
                                  >
                                    {initials(studentName)}
                                  </span>
                                  <button
                                    type="button"
                                    className="teacher-workspace-person-button"
                                    aria-label={t(
                                      `Open details for ${studentName}`,
                                      `${studentName} کی تفصیل کھولیں`,
                                    )}
                                    onClick={() => setOpenId(id)}
                                  >
                                    {studentName}
                                    <small>{id}</small>
                                  </button>
                                </div>
                              </th>
                              <td>
                                <progress
                                  aria-label={t(
                                    "Lessons complete",
                                    "مکمل اسباق",
                                  )}
                                  value={progress.completed.size}
                                  max={lessonCount}
                                />{" "}
                                <span>
                                  {number.format(progress.completed.size)}/
                                  {number.format(lessonCount)}
                                </span>
                              </td>
                              <td>{number.format(progress.activities)}</td>
                              <td>
                                {quiz === undefined
                                  ? "—"
                                  : percent.format(quiz)}
                              </td>
                              <td>
                                <span
                                  className="teacher-workspace-badge"
                                  data-status={status}
                                >
                                  {statusLabel(status, t)}
                                </span>
                              </td>
                            </tr>
                          );
                        },
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="teacher-workspace-empty">
                  {students.length === 0
                    ? t(
                        "Share the class code so students can join.",
                        "طلبہ کو کلاس کوڈ دیں تاکہ وہ شامل ہو سکیں۔",
                      )
                    : view === "quizzes" && quizzes.length === 0
                      ? t(
                          "Quiz results will appear after students submit a chapter quiz.",
                          "طلبہ کے باب کوئز جمع کرنے کے بعد نتائج ظاہر ہوں گے۔",
                        )
                      : t(
                          "No students match this filter.",
                          "اس انتخاب سے کوئی طالب علم نہیں ملا۔",
                        )}
                </p>
              )}
            </section>
          )}

          {(view === "students" || view === "overview") && (
            <form
              noValidate
              className="teacher-workspace-settings"
              onSubmit={(event) => {
                event.preventDefault();
                addStudents();
              }}
            >
              <label>
                {t(
                  "Add students (one name per line)",
                  "طلبہ شامل کریں (ہر سطر میں ایک نام)",
                )}
                <textarea
                  rows={4}
                  value={names}
                  onChange={(event) => setNames(event.target.value)}
                />
              </label>
              <button className="teacher-workspace-primary" type="submit">
                {t("Add students", "طلبہ شامل کریں")}
              </button>
              <label className="teacher-workspace-file">
                {t(
                  "Or upload a list (.csv or .txt, one name per line)",
                  "یا فہرست اپ لوڈ کریں (.csv یا .txt، ہر سطر میں ایک نام)",
                )}
                <input
                  type="file"
                  accept=".csv,.txt,text/csv,text/plain"
                  onChange={(event) => {
                    void loadFile(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
            </form>
          )}

          {reportOpen && (
            <ClassReport
              className={group.name}
              language={language}
              t={t}
              onClose={() => setReportOpen(false)}
              rows={students.map((x) => ({
                name: x.name,
                lessons: x.progress.completed.size,
                lessonCount,
                activities: x.progress.activities,
                quiz: x.quiz ?? null,
              }))}
            />
          )}
          {ask && (
            <ConfirmDialog
              danger
              title={
                ask.kind === "all"
                  ? t("Clear all results?", "تمام نتائج صاف کریں؟")
                  : ask.kind === "reset"
                    ? t(
                        "Reset this student's password?",
                        "اس طالب علم کا پاس ورڈ ری سیٹ کریں؟",
                      )
                    : ask.kind === "remove"
                      ? t("Remove this student?", "اس طالب علم کو ہٹائیں؟")
                      : t(
                          "Clear this student's results?",
                          "اس طالب علم کے نتائج صاف کریں؟",
                        )
              }
              body={
                ask.kind === "reset"
                  ? t(
                      "The old password stops working. Results are kept. The student sets a new password.",
                      "پرانا پاس ورڈ کام نہیں کرے گا۔ نتائج محفوظ رہیں گے۔ طالب علم نیا پاس ورڈ بنائے گا۔",
                    )
                  : ask.kind === "remove"
                    ? t(
                        "The student and all their results are deleted from this device. This cannot be undone.",
                        "طالب علم اور اس کے تمام نتائج اس ڈیوائس سے مٹ جائیں گے۔ یہ واپس نہیں ہو سکتا۔",
                      )
                    : t(
                        "Lessons, activities, quiz results and time spent are erased. This cannot be undone.",
                        "سبق، سرگرمیاں، کوئز کے نتائج اور وقت مٹ جائے گا۔ یہ واپس نہیں ہو سکتا۔",
                      )
              }
              confirmLabel={
                ask.kind === "reset"
                  ? t("Yes, reset", "ہاں، ری سیٹ کریں")
                  : t("Yes, delete", "ہاں، مٹا دیں")
              }
              cancelLabel={t("Cancel", "منسوخ کریں")}
              onConfirm={runAsk}
              onCancel={() => setAsk(null)}
            />
          )}
          {openId &&
            (() => {
              const s = students.find((x) => x.id === openId);
              if (!s) return null;
              const times = lessonTimes({
                classId: group.id,
                role: "student",
                id: s.id,
              });
              const rows: DetailRow[] = chapterLessons.flat().map((lesson) => ({
                lesson,
                done: s.progress.completed.has(lesson),
                time: times[lesson],
              }));
              const last = Math.max(
                0,
                ...Object.values(times).map((x) => x.last),
                s.progress.latestQuiz?.at ?? 0,
              );
              return (
                <StudentDetail
                  name={s.name}
                  id={s.id}
                  rows={rows}
                  activities={s.progress.activities}
                  quiz={s.quiz ?? null}
                  lastActive={last}
                  onClose={() => setOpenId(null)}
                  actions={
                    <>
                      <button
                        type="button"
                        className="teacher-danger-outline"
                        onClick={() => setAsk({ kind: "reset", id: s.id })}
                      >
                        {t("Reset password", "پاس ورڈ ری سیٹ کریں")}
                      </button>
                      <button
                        type="button"
                        className="teacher-danger-outline"
                        onClick={() => setAsk({ kind: "clear", id: s.id })}
                      >
                        {t(
                          "Clear this student's results",
                          "اس طالب علم کے نتائج صاف کریں",
                        )}
                      </button>
                      <button
                        type="button"
                        className="teacher-danger-outline"
                        onClick={() => setAsk({ kind: "remove", id: s.id })}
                      >
                        {t("Remove student", "طالب علم ہٹائیں")}
                      </button>
                    </>
                  }
                  t={t}
                />
              );
            })()}
          {(view === "students" || view === "overview") && (
            <section
              className="teacher-workspace-export"
              aria-label={t("Logins and results", "لاگ اِن اور نتائج")}
            >
              {created.length > 0 && (
                <div className="teacher-workspace-roster-scroll">
                  <h3>{t("New student logins", "نئے طلبہ کے لاگ اِن")}</h3>
                  <table data-testid="new-logins">
                    <thead>
                      <tr>
                        <th scope="col">{t("Name", "نام")}</th>
                        <th scope="col">{t("Student ID", "شناخت")}</th>
                        <th scope="col">{t("Class code", "کلاس کوڈ")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {created.map((s) => (
                        <tr key={s.id}>
                          <th scope="row">{s.name}</th>
                          <td dir="ltr">
                            <bdi>{s.id}</bdi>
                          </td>
                          <td dir="ltr">
                            <bdi>{group.code}</bdi>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="teacher-workspace-actions">
                    <button type="button" onClick={() => exportLogins(created)}>
                      {t(
                        "Download these logins (CSV)",
                        "یہ لاگ اِن ڈاؤن لوڈ کریں (CSV)",
                      )}
                    </button>
                    <button type="button" onClick={() => window.print()}>
                      {t("Print", "پرنٹ")}
                    </button>
                  </div>
                </div>
              )}
              <div className="teacher-workspace-actions">
                <button
                  type="button"
                  onClick={() =>
                    exportLogins(
                      readStudents().filter((s) => s.classId === group.id),
                    )
                  }
                  disabled={!students.length}
                >
                  {t(
                    "Export all student IDs (CSV)",
                    "تمام طلبہ کی شناخت (CSV)",
                  )}
                </button>
                <label>
                  {t("Month", "مہینہ")}
                  <input
                    type="month"
                    value={month}
                    onChange={(event) => setMonth(event.target.value)}
                  />
                </label>
                <button
                  type="button"
                  onClick={exportResults}
                  disabled={!students.length}
                >
                  {month
                    ? t(
                        "Export this month's results (CSV)",
                        "اس مہینے کے نتائج (CSV)",
                      )
                    : t("Export all results (CSV)", "تمام نتائج (CSV)")}
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
