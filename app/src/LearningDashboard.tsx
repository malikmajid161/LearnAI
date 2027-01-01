import { ChapterTopicIcon } from "./ChapterTopicIcon";
import "./chapter-card-colors.css";
import { isTeacherPreview } from "./features/access/teacher-preview";
import { useEffect, useRef, useState } from "react";
import { ConceptArt } from "./ConceptArt";
import { useInterfaceLanguage } from "./InterfaceLanguage";
import constants from "../../contracts/constants.json";
import { chapterLessons, courseProgress, courseProgressScore, lessonCount, resetCourseProgress } from "./features/access/course-progress";
import { readAccessSession } from "./features/access/preview-access";
import strings from "./shell-strings.json";
import intro from "../../chapters/ch02_data_the_fuel_of_ai/lesson02_00_what_is_data/learning.json";
import { lessons } from "../../chapters/ch02_data_the_fuel_of_ai/ui/content";
import { guidedLessons } from "./features/guided-learning/catalog";

const titles = new Map([
  ["1.1", strings.lesson_one], ["1.2", strings.lesson_two],
  ["1.3", { en: "AI in everyday life", ur: "روزمرہ زندگی میں اے آئی" }],
  ...[intro, ...lessons, ...guidedLessons].map(({ id, title }) => [id, title] as const),
]);
const chapterTitles = [strings.c1, strings.c2, strings.c3, strings.c4, strings.c5, strings.c6, strings.c7, strings.c8, strings.c9, strings.c10];
const concepts = ["scan", "data", "learn", "evaluate"] as const;
const fairSamples = { sunny: [24, 48], rainy: [12, 24] } as const;
const scenarios = new Map([
  ["1.1", strings.detail], ["1.2", strings.lesson_two_detail],
  ["1.3", { en: "Follow everyday predictions and check their limits", ur: "روزمرہ کے اندازے اور ان کی حد سمجھیں" }],
  ...[intro, ...lessons, ...guidedLessons].map(({ id, scenario }) => [id, scenario] as const),
]);

export function LearningDashboard() {
  const { language: lang } = useInterfaceLanguage();
  const t = (en: string, ur: string) => lang === "ur" ? ur : en;
  const session = readAccessSession();
  const [confirmReset, setConfirmReset] = useState(false);
  const [message, setMessage] = useState("");
  const [weather, setWeather] = useState<keyof typeof fairSamples>("sunny");
  const [weight, setWeight] = useState(3);
  const resetTrigger = useRef<HTMLButtonElement>(null);
  const cancelReset = useRef<HTMLButtonElement>(null);
  const resetOpened = useRef(false);
  useEffect(() => {
    if (confirmReset) cancelReset.current?.focus();
    else if (resetOpened.current) resetTrigger.current?.focus();
  }, [confirmReset]);
  const { completed, activities, latestQuiz } = courseProgress(session);
  const next = chapterLessons.flat().find((id) => !completed.has(id));
  const nextChapter = Number(next?.[0] ?? 4);
  const [expanded, setExpanded] = useState(() => new Set([nextChapter]));
  const percent = Math.round(completed.size * 100 / lessonCount);
  /** Lessons whose practice check is below the pass mark, weakest first. */
  const revisit = chapterLessons.flat()
    .flatMap((id) => { const score = courseProgressScore("practice." + id, session); return score !== undefined && score < constants.PASS_THRESHOLD ? [{ id, score }] : []; })
    .sort((a, b) => a.score - b.score).slice(0, 3);
  const [first, second] = fairSamples[weather];
  const change = second - first;
  const fairForecast = second + change;
  const weightedForecast = (24 + 72 * weight) / (1 + weight);

  function reset() {
    try {
      resetCourseProgress(session);
      setConfirmReset(false);
      window.location.reload();
    } catch {
      setMessage(t("Could not reset saved progress.", "محفوظ پیش رفت صاف نہیں ہو سکی۔"));
    }
  }

  if (isTeacherPreview(session)) return <div className="app-shell learning-dashboard" dir={lang === "ur" ? "rtl" : "ltr"}><main>
    <header className="dashboard-heading"><p>{t("Course library", "کورس کی لائبریری")}</p><h1>{t("Explore the lessons", "اسباق دیکھیں")}</h1><p>{t("Preview the available content. View your students in the teacher dashboard.", "دستیاب مواد کی جھلک دیکھیں۔ اپنے طلبہ کو استاد کے ڈیش بورڈ میں دیکھیں۔")}</p></header>
    <section id="dashboard-course" className="teacher-preview-chapters">{chapterLessons.map((ids,index)=><article key={index}><h2><bdi>{String(index+1).padStart(2,"0")}</bdi> · {chapterTitles[index][lang]}</h2><div className="teacher-preview-lessons">{ids.map(id=><a key={id} href={`#/lesson/${id}`}><bdi>{id}</bdi><span>{titles.get(id)?.[lang]}</span></a>)}</div><a className="teacher-preview-overview" href={`#/chapter/${index+1}`}>{t("Chapter overview", "باب کی تفصیل")} →</a></article>)}</section>
  </main></div>;
  return (
    <div className="app-shell learning-dashboard" dir={lang === "ur" ? "rtl" : "ltr"}>
      <main>
        <header className="dashboard-heading">
          <p>{t("Your learning space", "آپ کی تعلیمی جگہ")}</p>
          <h1>{session ? t(`Welcome back, ${session.name}.`, `خوش آمدید، ${session.name}۔`) : t("Your learning dashboard", "آپ کا تعلیمی ڈیش بورڈ")}</h1>
          <p>{next ? t("Your next lesson is ready.", "آپ کا اگلا سبق تیار ہے۔") : t("Review any lesson in the course path.", "کورس سے کوئی بھی سبق دہرائیں۔")}</p>
        </header>
        {revisit.length > 0 && (
          <section className="dashboard-revisit" aria-labelledby="dashboard-revisit">
            <h2 id="dashboard-revisit">{t("Worth another look", "دوبارہ دیکھنے کے قابل")}</h2>
            <ul>
              {revisit.map(({ id }) => (
                <li key={id}><a href={`#/lesson/${id}`}><bdi>{id}</bdi> · {titles.get(id)?.[lang]}</a></li>
              ))}
            </ul>
          </section>
        )}
        <div className="dashboard-overview">
          <section className="dashboard-resume" aria-labelledby="dashboard-next">
            <div>
              <p className="dashboard-kicker">{next ? `${t("Continue learning", "سیکھنا جاری رکھیں")} / ${strings.chapter[lang]} ${String(nextChapter).padStart(2, "0")}` : t("Course", "کورس")}</p>
              <h2 id="dashboard-next">{next ? titles.get(next)?.[lang] : t("All lessons complete", "تمام اسباق مکمل")}</h2>
              {next && <p className="dashboard-description">{scenarios.get(next)?.[lang]}</p>}
              <a className="dashboard-action" href={next ? `#/lesson/${next}` : "#dashboard-course"}>
                {next ? completed.size ? t("Resume lesson", "سبق جاری رکھیں") : t("Start lesson", "سبق شروع کریں") : t("Review the course", "کورس دہرائیں")} <span aria-hidden="true">→</span>
              </a>
            </div>
            <section className="dashboard-forecast" aria-label={t("Fair forecast preview", "میلے کے اندازے کی جھلک")}>
              <div className="dashboard-forecast-heading">
                <strong>{t("Fair forecast", "میلے کا اندازہ")}</strong>
                <div className="dashboard-weather" role="group" aria-label={t("Sample weather", "نمونے کا موسم")}>
                  <button type="button" aria-pressed={weather === "sunny"} onClick={() => setWeather("sunny")}>{t("Sunny", "دھوپ")}</button>
                  <button type="button" aria-pressed={weather === "rainy"} onClick={() => setWeather("rainy")}>{t("Rainy", "بارش")}</button>
                </div>
              </div>
              <div className="dashboard-forecast-values" aria-live="polite">
                {[
                  ["10:00 AM", first],
                  ["11:00 AM", second],
                  [t("12:00 PM forecast", "۱۲ بجے کا اندازہ"), fairForecast],
                ].map(([label, value]) => (
                  <div key={label}>
                    <div className="dashboard-forecast-bar" aria-hidden="true">
                      <span style={{ height: `${Number(value) / 72 * 100}%` }} />
                    </div>
                    <small>{label}</small>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <small>{t(`Sample data · +${change} per hour`, `نمونہ ڈیٹا · فی گھنٹہ +${change}`)}</small>
            </section>
          </section>
          <section className="dashboard-panel dashboard-practice" aria-labelledby="dashboard-practice-title">
            <p className="dashboard-kicker">{t("Practice space", "مشق کی جگہ")}</p>
            <h2 id="dashboard-practice-title">{t("Tutorial", "ٹیوٹوریل")}</h2>
            <p>{t("Give the second count more weight and watch the forecast change.", "دوسری گنتی کا وزن بڑھا کر بدلتا اندازہ دیکھیں۔")}</p>
            <div className="dashboard-slider">
              <div><label htmlFor="dashboard-weight">{t("Sample weight", "نمونے کا وزن")}</label>
                <output htmlFor="dashboard-weight" aria-live="polite">{Number(weightedForecast.toFixed(1))} {t("visitors", "آنے والے")}</output></div>
              <input id="dashboard-weight" type="range" min="1" max="6" value={weight} onChange={(event) => setWeight(event.currentTarget.valueAsNumber)} />
            </div>
            <a className="dashboard-lab-action" href="#/model-lab">{t("Open Tutorial", "ٹیوٹوریل کھولیں")} <span aria-hidden="true">→</span></a>
          </section>
        </div>
        <section id="dashboard-course" aria-labelledby="dashboard-course-title">
          <div className="dashboard-course-heading">
            <h2 id="dashboard-course-title">{t("Course path", "کورس کا راستہ")}</h2>
            <span className="dashboard-course-progress">
              {chapterLessons.filter((ids) => ids.every((id) => completed.has(id))).length} / {chapterLessons.length} {t("chapters complete", "ابواب مکمل")}
              <span className="dashboard-course-segments" aria-hidden="true">
                {chapterLessons.map((ids, index) => <i key={index} data-complete={ids.every((id) => completed.has(id))} data-current={next && index + 1 === nextChapter ? true : undefined} />)}
              </span>
            </span>
          </div>
          <div className="dashboard-chapters">
            {chapterLessons.map((ids, index) => {
              const count = ids.filter((id) => completed.has(id)).length;
              const chapter = index + 1;
              const isOpen = expanded.has(chapter);
              return (
                <article className="dashboard-chapter-card" data-chapter={chapter} data-state={count === ids.length ? "complete" : index + 1 === nextChapter && next ? "current" : "upcoming"} key={index}>
                  <div className="dashboard-chapter-row">
                  <a className="dashboard-chapter" href={`#/chapter/${chapter}`}>
                    <ConceptArt kind={concepts[index]} />
                    <div>
                      <small>{strings.chapter[lang]} {String(index + 1).padStart(2, "0")} · {ids.length} {t("lessons", "اسباق")}</small>
                      <strong>{chapterTitles[index][lang]}</strong>
                      <span>{scenarios.get(ids[0])?.[lang]}</span>
                    </div>
                    <span className="dashboard-chapter-status">{count === ids.length ? t("Complete", "مکمل") : index + 1 === nextChapter && next ? t("In progress", "جاری ہے") : t("Up next", "آنے والا")}</span>
                  </a>
                  <button className="dashboard-chapter-toggle" type="button"
                    aria-label={`${t("View lessons", "اسباق دیکھیں")} · ${chapterTitles[index][lang]}`}
                    aria-expanded={isOpen} aria-controls={`dashboard-lessons-${chapter}`}
                    onClick={() => setExpanded((previous) => {
                      const updated = new Set(previous);
                      if (updated.has(chapter)) updated.delete(chapter);
                      else updated.add(chapter);
                      return updated;
                    })}>
                    <span aria-hidden="true">{isOpen ? "⌃" : "⌄"}</span>
                  </button>
                  </div>
                  <div className="dashboard-lesson-list" id={`dashboard-lessons-${chapter}`} hidden={!isOpen}>
                    <ul>{ids.map((id) => (
                      <li key={id} data-current={id === next}>
                        <a href={`#/lesson/${id}`}>
                          <span>{id} · {titles.get(id)?.[lang]}</span>
                          <small>{completed.has(id) ? t("Complete · Review", "مکمل · دہرائیں") : id === next ? t("Resume lesson", "سبق جاری رکھیں") : t("Open lesson", "سبق کھولیں")}</small>
                          <p className="dashboard-lesson-description">{scenarios.get(id)?.[lang]}</p>
                        </a>
                      </li>
                    ))}</ul>
                    <div className="dashboard-chapter-actions">
                      <a href={`#/chapter/${chapter}`}>{t("Chapter overview", "باب کی تفصیل")}</a>
                      <a href={chapter === 1 ? "#/chapter/1/activity" : chapter === 2 ? "#/lesson/2.1/activity" : `#/lesson/${chapter}.1/activity`}>{t("Practice activity", "عملی سرگرمی")}</a>
                      <a href={`#/chapter/${chapter}/quiz`}>{t("Chapter quiz", "باب کا کوئز")}</a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="dashboard-chapters dashboard-future-chapters">
            {chapterTitles.slice(4).map((title, index) => (
              <article className="dashboard-chapter-card" data-chapter={index + 5} data-state="locked" key={title.en}>
                <div className="dashboard-locked">
                  <ChapterTopicIcon chapter={index + 5} />
                  <div>
                    <small>{strings.chapter[lang]} {String(index + 5).padStart(2, "0")}</small>
                    <h3>{title[lang]}</h3>
                    <p>{t("Lessons will appear when this chapter is ready.", "باب تیار ہونے پر اس کے اسباق یہاں دستیاب ہوں گے۔")}</p>
                  </div>
                  <a className="dashboard-lock-label" href={`#/chapter/${index + 5}`} aria-label={`${title[lang]} · ${t("Chapter preview, content locked", "باب کی جھلک، مواد مقفل")}`}>{t("Locked · View chapter", "مقفل · باب دیکھیں")}</a>
                </div>
              </article>
            ))}
          </div>
        </section>
        <details className="dashboard-panel dashboard-upcoming">
          <summary>{t("My progress", "میری پیش رفت")} · {percent}%</summary>
          <progress value={completed.size} max={lessonCount} aria-label={t("Lessons completed", "مکمل اسباق")} />
          <p>{completed.size} / {lessonCount} {t("lessons completed", "اسباق مکمل")}</p>
          <dl className="dashboard-stats">
            <div><dt>{t("Activities finished", "مکمل سرگرمیاں")}</dt><dd>{activities}</dd></div>
            <div><dt>{t("Latest chapter quiz", "تازہ ترین باب کوئز")}</dt><dd>{latestQuiz ? `${Math.round(latestQuiz.score * 100)}%` : "—"}</dd></div>
          </dl>
        </details>
        <section className="dashboard-settings">
          {confirmReset ? (
            <>
              <p>{t("Clear your saved lessons, activity progress, and quiz results on this device?", "اس ڈیوائس پر محفوظ اسباق، سرگرمیوں اور کوئز کے نتائج صاف کریں؟")}</p>
              <button ref={cancelReset} type="button" className="dashboard-reset" onClick={() => setConfirmReset(false)}>{t("Cancel", "منسوخ کریں")}</button>
              <button type="button" className="dashboard-reset" onClick={reset}>{t("Yes, reset my progress", "ہاں، میری پیش رفت صاف کریں")}</button>
            </>
          ) : session?.remote ? null : (
            <button ref={resetTrigger} type="button" className="dashboard-reset" onClick={() => {
              resetOpened.current = true;
              setConfirmReset(true);
            }}>{t("Reset my progress", "میری پیش رفت صاف کریں")}</button>
          )}
          {message && <p role="alert">{message}</p>}
        </section>
      </main>
    </div>
  );
}
