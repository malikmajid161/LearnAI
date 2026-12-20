import { PUBLIC_WEB, isPublicLearner, publicLearningSession } from "./features/access/public-web";
import { PublicWebEntry, PublicLearnerMenu } from "./features/access/PublicWebEntry";
import { HeaderAccountContext, TeacherCourseReturnContext } from "./features/access/HeaderAccount";
// App entry implementation. Owner: Majid.
import {
  AccessEntry,
  AccessMenu,
  TeacherHome,
} from "./features/access/AccessEntry";
import {
  clearAccessSession,
  readAccessSession,
  saveAccessSession,
  type AccessSession,
} from "./features/access/preview-access";
import { SchoolTeacherHome } from "./features/access/SchoolTeacherHome";
import { startLearningTimer } from "./features/access/learning-time";
import { schoolLogout, watchProgress } from "./features/access/school-server";
import { useInterfaceLanguage } from "./InterfaceLanguage";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import symbol from "./assets/brand/learnai-symbol.webp";
import strings from "./shell-strings.json";
import "./startup.css";
import { GuidancePanel } from "./features/guidance/GuidancePanel";

// The course is most of the code. It loads while the intro and sign-in screens
// are showing, so those screens do not wait for it.
const loadCourse = () => import("./CourseApp");
const Course = lazy(loadCourse);
const course = (
  <Suspense
    fallback={
      <p role="status" className="course-loading">
        Loading… / لوڈ ہو رہا ہے…
      </p>
    }
  >
    <Course />
  </Suspense>
);

/** Startup Intro at this module boundary. */
export function StartupIntro({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(onComplete, reduced ? 150 : 2600);
    return () => {
      window.clearTimeout(timer);
    };
  }, [onComplete]);
  return (
    <main className="startup-intro" aria-label={strings.brand.en}>
      <div className="startup-halo" aria-hidden="true" />
      <div className="startup-content">
        <img
          className="startup-symbol"
          src={symbol}
          alt=""
          width="180"
          height="180"
        />
        <h1 className="startup-name">
          <span>{strings.brand.en.slice(0, -2)}</span>
          <span>{strings.brand.en.slice(-2)}</span>
        </h1>
        <p className="startup-tagline">{strings.splash_tagline.en}</p>
        <div className="startup-line" aria-hidden="true">
          <span />
        </div>
      </div>
    </main>
  );
}
/** App Entry at this module boundary. */
export function AppEntry() {
  const [intro, setIntro] = useState(true);
  const [preview] = useState(
    () =>
      import.meta.env.DEV && window.location.hash === "#/lesson/1.1/preview",
  );
  const [session, setSession] = useState<AccessSession | null>(
    readAccessSession,
  );
  const [courseOpen, setCourseOpen] = useState(false);
  const [schoolEntry, setSchoolEntry] = useState(false);
  const { language } = useInterfaceLanguage();
  useEffect(() => {
    const timer = window.setTimeout(() => void loadCourse().catch(() => {}), 400);
    return () => window.clearTimeout(timer);
  }, []);
  const endSession = useCallback(() => {
    clearAccessSession();
    setSession(null);
    setCourseOpen(false);
    setSchoolEntry(false);
  }, []);
  useEffect(() => {
    if (session?.remote && session.role === "student")
      return watchProgress(session, endSession);
  }, [session, endSession]);
  useEffect(() => {
    if (session?.role === "student") return startLearningTimer(session);
  }, [session]);
  function enter(next: AccessSession) {
    try {
      saveAccessSession(next);
    } catch {
      /* Continue with an in-memory preview session. */
    }
    setSession(next);
    setCourseOpen(false);
  }
  function leave() {
    // A last upload before a shared lab PC is handed on. If offline, the work
    // stays saved under this student and uploads at their next sign-in here.
    if (session?.remote) void schoolLogout(session);
    endSession();
  }
  if (preview) return course;
  if (intro) return <StartupIntro onComplete={() => setIntro(false)} />;
  if (!session && PUBLIC_WEB && !schoolEntry) return <PublicWebEntry onStart={() => enter(publicLearningSession(language))} onSchool={() => setSchoolEntry(true)} />;
  if (!session) return <>{PUBLIC_WEB && <button className="public-school-back" type="button" onClick={() => setSchoolEntry(false)}>{language === "ur" ? "عوامی لرننگ پر واپس" : "Back to public learning"}</button>}<AccessEntry onEnter={enter} /></>;
  if (session.role === "teacher" && !courseOpen && session.remote)
    return (
      <SchoolTeacherHome
        session={session}
        onSessionChange={next => { saveAccessSession(next); setSession(next); }}
        onCourse={() => { window.location.hash = "#/home"; setCourseOpen(true); }}
        onLeave={leave}
      />
    );
  if (session.role === "teacher" && !courseOpen)
    return (
      <TeacherHome
        session={session}
        onCourse={() => { window.location.hash = "#/home"; setCourseOpen(true); }}
        onLeave={leave}
      />
    );
  return (
    <HeaderAccountContext.Provider
      value={
        isPublicLearner(session) ? <PublicLearnerMenu onLeave={leave} /> : <AccessMenu
          session={session}
          onLeave={leave}
          onTeacher={
            session.role === "teacher" ? () => setCourseOpen(false) : undefined
          }
        />
      }
    >
      <TeacherCourseReturnContext.Provider value={session.role === "teacher" ? () => setCourseOpen(false) : null}>{course}{session.role !== "teacher" && <GuidancePanel />}</TeacherCourseReturnContext.Provider>
    </HeaderAccountContext.Provider>
  );
}
