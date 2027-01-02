import { isTeacherPreview } from "./features/access/teacher-preview";
import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CourseBack } from "./CourseBack";
import { BrandLogo } from "./BrandLogo";
import { InterfaceLanguageSwitch, useInterfaceLanguage } from "./InterfaceLanguage";
import { HeaderAccount, TeacherCourseReturnContext } from "./features/access/HeaderAccount";
import { chapterLessons, courseProgress } from "./features/access/course-progress";
import "./workspace.css";
import { ActivityFooter } from "./features/narrated-learning/ActivityFooter";
import { LessonPracticeLinks } from "./features/chapter-practice/PracticeLinks";

export function CourseWorkspace({ children }: { children: ReactNode }) {
  const { language } = useInterfaceLanguage();
  const teacherPreview = isTeacherPreview();
  const returnToTeacher = useContext(TeacherCourseReturnContext);
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  const contentRef = useRef<HTMLDivElement>(null);
  const previousRoute = useRef(window.location.hash);
  const [hash, setHash] = useState(window.location.hash);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [hash]);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menuOpen]);
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    if (previousRoute.current === hash) return;
    previousRoute.current = hash;
    if (hash === "#dashboard-course") return;
    const frame = requestAnimationFrame(() => {
      const heading = contentRef.current?.querySelector("h1");
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  const chapterFromRoute = hash.match(/^#\/(?:chapter|lesson)\/(10|[1-9])/);
  const lessonMatch = hash.match(/^#\/lesson\/((?:10|[1-9])\.\d)(?:\/(activity|practice|quiz)(?:\/[a-z0-9-]+)?)?$/);
  const activityOne = hash === "#/chapter/1/activity" || hash === "#/lesson/1.1/practice";
  const lessonId = lessonMatch?.[1] ?? (activityOne ? "1.1" : undefined);
  const lessonAvailable = lessonId ? chapterLessons.flat().includes(lessonId) : false;
  const phase = activityOne || lessonMatch?.[2] === "activity" ? 1 : lessonMatch?.[2] === "quiz" || lessonMatch?.[2] === "practice" ? 2 : 0;
  const chapterQuiz = /^#\/chapter\/[1-4]\/quiz$/.test(hash);
  const hasFlow = Boolean(lessonId || chapterQuiz || hash === "#/model-lab");
  const completed = courseProgress().completed;
  const nextChapter = chapterLessons.findIndex((ids) => ids.some((id) => !completed.has(id))) + 1;
  const quizChapter = chapterFromRoute?.[1] ?? (nextChapter || 4);
  const active = teacherPreview && hash === "#/my-marks" ? "home" : hash === "#/model-lab" ? "lab" : hash === "#/training-lab" || hash === "#/image-training" ? "training" : hash === "#/dataset-builder" ? "dataset" : hash === "#/ai-tools" ? "tools" : hash === "#/final-project" ? "project" : hash === "#/my-marks" ? "marks" : !activityOne && (hash.endsWith("/quiz") || hash.endsWith("/practice")) ? "quiz"
    : chapterFromRoute || hash === "#dashboard-course" ? "course" : "home";
  const links = [
    { id: "home", href: "#/home", icon: "⌂", label: t("Home", "ہوم") },
    { id: "course", href: "#dashboard-course", icon: "▤", label: t("Course path", "کورس کا راستہ") },
    { id: "lab", href: "#/model-lab", icon: "◇", label: t("Tutorial", "ٹیوٹوریل") },
    { id: "dataset", href: "#/dataset-builder", icon: "▦", label: t("Dataset Builder", "ڈیٹا سیٹ بلڈر") },
    { id: "training", href: "#/image-training", icon: "⚙", label: t("Training Lab", "ٹریننگ لیب") },
    { id: "tools", href: "#/ai-tools", icon: "✦", label: t("AI Tools", "اے آئی ٹولز") },
    { id: "project", href: "#/final-project", icon: "⚑", label: t("Final project", "فائنل پراجیکٹ") },
    { id: "revision", href: "#/revision", icon: "↻", label: t("Revision", "دہرائی") },
    { id: "marks", href: "#/my-marks", icon: "★", label: t("My marks", "میرے نمبر") },
    { id: "quiz", href: `#/chapter/${quizChapter}/quiz`, icon: "✓", label: teacherPreview ? t("Quiz preview", "کوئز کی جھلک") : t("Quizzes", "کوئز") },
  ];
  useEffect(() => {
    if (hash === "#dashboard-course") {
      const frame = requestAnimationFrame(() => document.getElementById("dashboard-course")?.scrollIntoView());
      return () => cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [hash]);

  return (
    <div className={teacherPreview ? "course-workspace teacher-course-preview" : "course-workspace"} data-phase={hasFlow ? phase === 1 ? "activity" : phase === 2 ? "quiz" : "learning" : undefined} dir={language === "ur" ? "rtl" : "ltr"}>
      <a className="workspace-skip" href="#workspace-main" onClick={(event) => { event.preventDefault(); document.getElementById("workspace-main")?.focus(); }}>{t("Skip to content", "مواد پر جائیں")}</a>
      <aside className="workspace-sidebar">
        <a className="workspace-brand" href="#/home"><BrandLogo /></a>
        <button type="button" className="workspace-menu-button" aria-expanded={menuOpen} aria-controls="workspace-nav" onClick={() => setMenuOpen(open => !open)}>
          <span aria-hidden="true" className="workspace-menu-icon"><i /><i /><i /></span>
          <span className="workspace-menu-label">{menuOpen ? t("Close menu", "مینو بند کریں") : t("Menu", "مینو")}</span>
        </button>
        <nav id="workspace-nav" data-open={menuOpen ? "true" : "false"} aria-label={t("Learning workspace", "تعلیمی جگہ")}>
          {links.filter(link => !teacherPreview || link.id !== "marks").map(({ id, href, icon, label }) => (
            <a key={id} href={href} aria-current={active === id ? "page" : undefined}
              onClick={() => {
                if (hash === "#dashboard-course" && id === "course") document.getElementById("dashboard-course")?.scrollIntoView();
              }}>
              <span aria-hidden="true">{icon}</span>{label}
            </a>
          ))}
        </nav>
        <div className="workspace-sidebar-note"><strong>{t("A little curiosity, every day.", "ہر روز کچھ نیا سیکھیں۔")}</strong>{t("Learn a concept, give it a try, then check what you know.", "سبق سمجھیں، سرگرمی کریں، پھر اپنی سمجھ جانچیں۔")}</div>
      </aside>
      <div className="workspace-content">
        <header className="workspace-top">
          <span>{links.find(({ id }) => id === active)?.label}</span>
          <div className="workspace-account"><InterfaceLanguageSwitch /><HeaderAccount /></div>
        </header>
        {teacherPreview && <aside className="teacher-preview-banner"><div><strong>{t("Teacher course preview", "استاد کے لیے کورس کی جھلک")}</strong><p>{t("Browse the content. Personal marks and student progress are not recorded here.", "مواد دیکھیں۔ یہاں ذاتی نمبر یا طالب علم کی پیش رفت محفوظ نہیں ہوتی۔")}</p></div>{returnToTeacher && <button type="button" onClick={returnToTeacher}>{t("Back to teacher dashboard", "استاد کے ڈیش بورڈ پر واپس جائیں")}</button>}</aside>}
        {hasFlow && <div className="workspace-route-bar">
          <CourseBack href={lessonId ? phase ? `#/lesson/${lessonId}` : `#/chapter/${lessonId.split(".")[0]}` : chapterQuiz ? `#/chapter/${quizChapter}` : "#/home"} />
          {lessonId && <div className="workspace-lesson-context"><strong>{t("Lesson", "سبق")} <bdi>{lessonId}</bdi></strong><span>{!lessonAvailable ? t("Locked · Content in preparation", "مقفل · مواد تیار ہو رہا ہے") : completed.has(lessonId) ? t("Learning complete · Review anytime", "سبق مکمل · دوبارہ دیکھیں") : t("Learn at your own pace", "اپنی رفتار سے سیکھیں")}</span></div>}
          {lessonId && <nav className="workspace-lesson-steps" aria-label={t("Lesson steps", "سبق کے مراحل")}>
            {[t("Learning", "سبق سمجھیں"), t("Activity", "سرگرمی"), t("Practice check", "مشق کی جانچ")].map((label, index) => {
              const href = index === 0 ? `#/lesson/${lessonId}` : index === 1 ? `#/lesson/${lessonId}/activity` : `#/lesson/${lessonId}/quiz`;
              return !lessonAvailable ? <span className="workspace-step-unavailable" key={label} title={!lessonAvailable ? t("Content is being prepared", "مواد تیار ہو رہا ہے") : t("This introduction has no separate activity or quiz", "اس تعارف کی الگ سرگرمی یا کوئز نہیں ہے")}><b>{index + 1}</b>{label}</span> : <a key={label} href={href} aria-current={phase === index ? "step" : undefined}><b>{index + 1}</b>{label}</a>;
            })}
          </nav>}
        </div>}
        <div id="workspace-main" ref={contentRef} className={hasFlow ? "has-route-flow" : undefined} tabIndex={-1}>{phase === 1 && lessonAvailable && lessonId && <LessonPracticeLinks lesson={lessonId} hash={hash} />}{children}{phase === 0 && lessonAvailable && lessonId && <LessonPracticeLinks lesson={lessonId} hash={hash} />}{chapterQuiz && <nav className="activity-page-footer"><a className="activity-next-quiz" href={chapterLessons[Number(chapterFromRoute?.[1])] ? `#/lesson/${chapterLessons[Number(chapterFromRoute?.[1])][0]}` : "#/home"}>{hash === "#/chapter/4/quiz" ? t("Course home", "مرکزی صفحہ") : t("Next chapter", "اگلا باب")} →</a></nav>}{phase > 0 && lessonAvailable && lessonId && <ActivityFooter lesson={lessonId}/>}</div>
      </div>
    </div>
  );
}
