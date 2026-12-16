import { useEffect, useState } from "react";
import { BrandLogo } from "../../BrandLogo";
import { InterfaceLanguageSwitch, useInterfaceLanguage } from "../../InterfaceLanguage";
import constants from "../../../../contracts/constants.json";
import { courseProgress, lessonCount } from "./course-progress";
import { readClass, readStudents, saveClass, type AccessSession } from "./preview-access";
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
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  const [group, setGroup] = useState(readClass);
  const [code, setCode] = useState(group.code);
  const [name, setName] = useState(group.name);
  const [message, setMessage] = useState("");
  const [view, setView] = useState<View>("overview");
  const [filter, setFilter] = useState<Filter>("all");
  const [, refreshRoster] = useState(0);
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
    ? students.reduce((sum, student) => sum + student.progress.completed.size, 0) / (students.length * lessonCount)
    : 0;
  const averageQuiz = quizzes.length
    ? quizzes.reduce((sum, student) => sum + (student.quiz ?? 0), 0) / quizzes.length
    : undefined;
  const roster = (view === "quizzes" ? quizzes : students).filter(({ quiz }) => {
    if (filter === "all") return true;
    if (quiz === undefined) return false;
    return filter === "on-track" ? quiz >= constants.PASS_THRESHOLD : quiz < constants.PASS_THRESHOLD;
  });
  const visible = view === "overview" ? roster.slice(0, previewLimit) : roster;

  function selectView(next: View, keepFilter = false) {
    setView(next);
    if (!keepFilter) setFilter("all");
    setMessage("");
  }

  function save() {
    const normalized = code.trim();
    if (!/^[A-Z0-9-]{4,12}$/.test(normalized)) {
      setMessage(t("Use 4–12 capital letters, numbers or hyphens.", "کوڈ میں ۴ سے ۱۲ انگریزی حروف یا اعداد استعمال کریں۔"));
      return;
    }
    try {
      const next = { ...group, code: normalized, name: name.trim() || group.name, teacher: session.name };
      saveClass(next);
      setGroup(next);
      setName(next.name);
      setCode(next.code);
      setMessage(t("Classroom settings saved.", "کلاس کی ترتیبات محفوظ ہو گئیں۔"));
    } catch {
      setMessage(t("Could not save right now. Try again.", "اس وقت محفوظ نہیں ہو سکا۔ دوبارہ کوشش کریں۔"));
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(group.code);
      setMessage(t("Class code copied.", "کلاس کوڈ کاپی ہو گیا۔"));
    } catch {
      setMessage(t("Select the saved code and copy it manually.", "کوڈ منتخب کر کے کاپی کریں۔"));
    }
  }

  function initials(fullName: string) {
    return fullName.trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join("").toLocaleUpperCase();
  }

  return (
    <div className="teacher-workspace" dir={language === "ur" ? "rtl" : "ltr"}>
      <aside className="teacher-workspace-sidebar">
        <div className="teacher-workspace-brand"><BrandLogo /></div>
        <nav aria-label={t("Teacher workspace", "استاد کی جگہ")}>
          {(Object.keys(labels) as View[]).map((item) => (
            <button key={item} type="button" aria-current={item === view ? "page" : undefined} onClick={() => selectView(item)}>
              <span aria-hidden="true">{({ overview: "▦", students: "◉", quizzes: "✓", settings: "⚙" })[item]}</span>
              {labels[item]}
            </button>
          ))}
        </nav>
        <div className="teacher-workspace-profile">
          <span className="teacher-workspace-avatar" aria-hidden="true">{initials(session.name)}</span>
          <div><strong>{session.name}</strong><small>{t("Teacher", "استاد")}</small></div>
          <button type="button" onClick={onLeave}>{t("Switch role", "کردار تبدیل کریں")}</button>
        </div>
      </aside>
      <div className="teacher-workspace-content">
        <header className="teacher-workspace-top">
          <span>{t("My classroom", "میری کلاس")} <span aria-hidden="true">/</span> <strong>{labels[view]}</strong></span>
          <div><InterfaceLanguageSwitch /><button type="button" onClick={onCourse}>{t("Open course", "کورس کھولیں")}</button></div>
        </header>
        <main>
          {view !== "overview" && <button className="teacher-back" type="button" onClick={() => selectView("overview")}><span aria-hidden="true">{language === "ur" ? "→" : "←"}</span> {t("Back to dashboard", "ڈیش بورڈ پر واپس")}</button>}
          <header className="teacher-workspace-heading">
            <div><h1>{labels[view]}</h1><p>{group.name}</p></div>
            <div className="teacher-workspace-code">
              <div><span>{t("Class join code", "کلاس میں شمولیت کا کوڈ")}</span><strong dir="ltr">{group.code}</strong></div>
              <button type="button" onClick={copyCode}>{t("Copy code", "کوڈ کاپی کریں")}</button>
            </div>
          </header>
          <p className="teacher-workspace-status" role="status">{message}</p>
          {view === "overview" && (
            <dl className="teacher-workspace-metrics">
              <div><dt>{t("Students enrolled", "درج شدہ طلبہ")}</dt><dd>{number.format(students.length)}</dd></div>
              <div>
                <dt id="teacher-average-progress">{t("Average lesson progress", "اوسط سبق پیش رفت")}</dt>
                <dd>{percent.format(averageProgress)}</dd>
                <progress aria-labelledby="teacher-average-progress" value={averageProgress} max={1} />
              </div>
              <div><dt>{t("Average latest quiz", "اوسط تازہ کوئز")}</dt><dd>{averageQuiz === undefined ? "—" : percent.format(averageQuiz)}</dd></div>
            </dl>
          )}
          {view === "settings" ? (
            <form className="teacher-workspace-settings" onSubmit={(event) => { event.preventDefault(); save(); }}>
              <label>{t("Class name", "کلاس کا نام")}<input value={name} maxLength={50} onChange={(event) => setName(event.target.value)} /></label>
              <label>{t("Class code", "کلاس کوڈ")}<input value={code} dir="ltr" maxLength={12} onChange={(event) => setCode(event.target.value.toUpperCase())} /></label>
              <button className="teacher-workspace-primary" type="submit">{t("Save changes", "تبدیلیاں محفوظ کریں")}</button>
            </form>
          ) : (
            <section className="teacher-workspace-roster" aria-labelledby="teacher-roster-title">
              <header>
                <div>
                  <h2 id="teacher-roster-title">{view === "quizzes" ? labels.quizzes : t("Student roster", "طلبہ کی فہرست")}</h2>
                  <p>{t("Results saved on this device", "اس ڈیوائس پر محفوظ نتائج")}</p>
                </div>
                {students.length > 0 && (
                  <div className="teacher-workspace-filters" role="group" aria-label={t("Filter students by quiz result", "کوئز کے نتیجے کے لحاظ سے طلبہ چھانٹیں")}>
                    {(Object.keys(filters) as Filter[]).map((item) => (
                      <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{filters[item]}</button>
                    ))}
                    {view === "overview" && roster.length > previewLimit && (
                      <button type="button" onClick={() => selectView("students", true)}>{t("View all", "سب دیکھیں")}</button>
                    )}
                  </div>
                )}
              </header>
              {visible.length ? (
                <div className="teacher-workspace-table-wrap" role="region" aria-labelledby="teacher-roster-title" tabIndex={0}>
                  <table>
                    <thead><tr>
                      <th scope="col">{t("Student", "طالب علم")}</th>
                      <th scope="col">{t("Lesson progress", "سبق کی پیش رفت")}</th>
                      <th scope="col">{t("Activities", "سرگرمیاں")}</th>
                      <th scope="col">{t("Latest quiz", "تازہ کوئز")}</th>
                      <th scope="col">{t("Status", "حالت")}</th>
                    </tr></thead>
                    <tbody>{visible.map(({ id, name: studentName, progress, quiz }) => {
                      const status = quiz === undefined ? "pending" : quiz >= constants.PASS_THRESHOLD ? "on-track" : "attention";
                      return (
                        <tr key={id}>
                          <th scope="row"><div className="teacher-workspace-person">
                            <span className="teacher-workspace-avatar" aria-hidden="true">{initials(studentName)}</span>
                            <div>{studentName}<small>{id}</small></div>
                          </div></th>
                          <td><progress aria-label={t("Lessons complete", "مکمل اسباق")} value={progress.completed.size} max={lessonCount} /> <span>{number.format(progress.completed.size)}/{number.format(lessonCount)}</span></td>
                          <td>{number.format(progress.activities)}</td>
                          <td>{quiz === undefined ? "—" : percent.format(quiz)}</td>
                          <td><span className="teacher-workspace-badge" data-status={status}>{status === "pending" ? t("Quiz pending", "کوئز باقی ہے") : filters[status]}</span></td>
                        </tr>
                      );
                    })}</tbody>
                  </table>
                </div>
              ) : (
                <p className="teacher-workspace-empty">
                  {students.length === 0
                    ? t("Share the class code so students can join.", "طلبہ کو کلاس کوڈ دیں تاکہ وہ شامل ہو سکیں۔")
                    : view === "quizzes" && quizzes.length === 0
                      ? t("Quiz results will appear after students submit a chapter quiz.", "طلبہ کے باب کوئز جمع کرنے کے بعد نتائج ظاہر ہوں گے۔")
                      : t("No students match this filter.", "اس انتخاب سے کوئی طالب علم نہیں ملا۔")}
                </p>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
