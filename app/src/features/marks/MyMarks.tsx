// Student's own marks: best score, attempts and lessons to revisit, per chapter. Owner: Majid.
import constants from "../../../../contracts/constants.json";
import { chapterMark, type MarkAttempt } from "@learnai/progress/marks";
import { hasRecordedPass } from "@learnai/progress/unlocks";
import { readPreviewResults } from "../../../../chapters/ch01_what_is_ai/ui/quiz/preview-results";
import { readProgress } from "../../../../chapters/ch02_data_the_fuel_of_ai/ui/progress/store";
import { CourseBack } from "../../CourseBack";
import { CourseHeader } from "../../CourseInterface";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import strings from "../../shell-strings.json";
import {
  chapterLessons,
  courseAttempts,
  courseProgressScore,
} from "../access/course-progress";
import {
  readAccessSession,
  type AccessSession,
} from "../access/preview-access";
import "../guided-learning/model-lab.css";
import "./my-marks.css";

const passMark = constants.PASS_THRESHOLD;

function readMark(chapter: number, session: AccessSession | null) {
  const recordedPass = hasRecordedPass(localStorage, session, chapter);
  if (chapter === 1) {
    const saved = readPreviewResults(session);
    const history = courseAttempts(1, session);
    if (saved && !history.length)
      history.push({
        score: saved.last.correct / saved.last.total,
        at: Date.parse(saved.last.at),
      });
    return chapterMark(history, {
      passMark,
      recordedPass,
      summary: saved
        ? {
            best: saved.best.correct / saved.best.total,
            attempts: saved.attempts,
          }
        : undefined,
    });
  }
  if (chapter === 2)
    return chapterMark(
      readProgress(session)
        .attempts.filter((a) => a.scope === "chapter")
        .map((a) => ({ score: a.raw, at: Date.parse(a.submittedAt) })),
      { passMark, recordedPass },
    );
  return chapterMark(courseAttempts(chapter, session), {
    passMark,
    recordedPass,
  });
}

export function MyMarks() {
  const { language: lang } = useInterfaceLanguage();
  const ur = lang === "ur";
  const t = (en: string, urdu: string) => (ur ? urdu : en);
  const session = readAccessSession();
  const percent = (value: number) => `${Math.floor(value * 100 + 1e-9)}%`;
  const date = new Intl.DateTimeFormat(ur ? "ur" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const status = {
    "not-tried": t("Not attempted", "ابھی نہیں دیا"),
    passed: t("Passed", "پاس"),
    "not-passed": t("Not passed yet", "ابھی پاس نہیں"),
  };
  const chapterTitles = [strings.c1, strings.c2, strings.c3, strings.c4];
  const chapters = chapterLessons.map((lessons, index) => ({
    number: index + 1,
    title: chapterTitles[index][lang],
    mark: readMark(index + 1, session),
    lessonScores: lessons.flatMap((id) => {
      const score = courseProgressScore("practice." + id, session);
      return score !== undefined ? [{ id, score }] : [];
    }),
  }));
  const allLessons = chapterLessons.flat();
  const scores = allLessons.map((id) => ({
    id,
    score: courseProgressScore("practice." + id, session),
  }));
  const tried = scores.filter((x) => x.score !== undefined);
  const passedCount = scores.filter((x) => (x.score ?? 0) >= passMark).length;
  const next =
    scores.find((x) => x.score === undefined) ??
    scores.find((x) => (x.score ?? 0) < passMark);
  const pct = Math.round((passedCount / allLessons.length) * 100);
  const quotes: [string, string][] = [
    ["Every expert was once a beginner.", "ہر ماہر کبھی مبتدی ہی تھا۔"],
    [
      "Mistakes are proof that you are trying.",
      "غلطیاں اس بات کا ثبوت ہیں کہ آپ کوشش کر رہے ہیں۔",
    ],
    [
      "Small steps every day beat big jumps once.",
      "روز کے چھوٹے قدم، ایک بڑی چھلانگ سے بہتر ہیں۔",
    ],
    ["Curiosity is the engine of learning.", "تجسس سیکھنے کا انجن ہے۔"],
    [
      "Practice makes progress, not perfection.",
      "مشق سے ترقی ہوتی ہے، کمال نہیں۔",
    ],
    ["Ask why. Then ask why again.", "کیوں پوچھیں۔ پھر دوبارہ کیوں پوچھیں۔"],
    ["Learning is a journey, not a race.", "سیکھنا سفر ہے، دوڑ نہیں۔"],
  ];
  const quote = quotes[Math.floor(Date.now() / 86400000) % quotes.length];
  const message =
    passedCount === allLessons.length
      ? t(
          "All lessons passed. Try the chapter quizzes to finish strong!",
          "تمام سبق پاس۔ اب باب کے کوئز دے کر شاندار اختتام کریں!",
        )
      : passedCount > 0
        ? t(
            `${passedCount} of ${allLessons.length} lessons passed. Keep going!`,
            `${allLessons.length} میں سے ${passedCount} سبق پاس۔ جاری رکھیں!`,
          )
        : t(
            "Start with your first lesson. You can do this.",
            "پہلے سبق سے شروع کریں۔ آپ کر سکتے ہیں۔",
          );
  return (
    <div
      className="app-shell course-shell"
      dir={ur ? "rtl" : "ltr"}
      lang={lang}
    >
      <CourseHeader />
      <main className="course-main model-lab my-marks">
        <CourseBack href="#/home" />
        <h1>{t("My marks", "میرے نمبر")}</h1>
        <p>
          {t(
            `Your best score in every chapter quiz, and your last score in every lesson quiz. You need ${percent(passMark)} to pass.`,
            `ہر باب کے کوئز میں آپ کا سب سے اچھا نتیجہ، اور ہر سبق کے کوئز کا آخری نتیجہ۔ پاس ہونے کے لیے ${percent(passMark)} چاہئیں۔`,
          )}
        </p>
        <section
          className="tracker"
          aria-label={t("Progress tracker", "پیش رفت")}
        >
          <div className="tracker-top">
            <strong>{pct}%</strong>
            <span>{message}</span>
          </div>
          <meter
            min={0}
            max={100}
            value={pct}
            aria-label={t("Lessons passed", "پاس شدہ سبق")}
          />
          <ul className="tracker-dots">
            {scores.map(({ id, score }) => (
              <li key={id}>
                <a
                  href={`#/lesson/${id}`}
                  data-state={
                    score === undefined
                      ? "todo"
                      : score >= passMark
                        ? "pass"
                        : "retry"
                  }
                  title={`${t("Lesson", "سبق")} ${id}`}
                  aria-label={`${t("Lesson", "سبق")} ${id}: ${score === undefined ? t("not tried", "ابھی نہیں") : percent(score)}`}
                >
                  <small>{t("Lesson", "سبق")}</small><bdi>{id}</bdi>
                </a>
              </li>
            ))}
          </ul>
          <p className="tracker-legend">
            <span data-state="pass">● {t("Passed", "پاس")}</span>{" "}
            <span data-state="retry">● {t("Try again", "دوبارہ")}</span>{" "}
            <span data-state="todo">● {t("Not started", "شروع نہیں")}</span>
          </p>
          {next && (
            <a className="tracker-next" href={`#/lesson/${next.id}`}>
              {tried.length === 0
                ? t("Start Lesson", "سبق شروع کریں")
                : t("Next step: Lesson", "اگلا قدم: سبق")}{" "}
              <bdi>{next.id}</bdi> →
            </a>
          )}
          <blockquote>“{quote[ur ? 1 : 0]}”</blockquote>
        </section>
        <div className="model-lab-results">
          {chapters.map(({ number, title, mark, lessonScores }) => {
            const weak = lessonScores.filter(({ score }) => score < passMark);
            const good = lessonScores.filter(({ score }) => score >= passMark);
            return (
              <article key={number} data-chapter={number}>
                <small>
                  {strings.chapter[lang]}{" "}
                  <bdi>{String(number).padStart(2, "0")}</bdi>
                </small>
                <h2>{title}</h2>
                <p className="my-marks-score">
                  <strong>
                    {mark.best === null ? "—" : percent(mark.best)}
                  </strong>
                  <span data-status={mark.status}>{status[mark.status]}</span>
                </p>
                {mark.status === "passed" && mark.best === null && (
                  <p>
                    {t(
                      "You passed this chapter. The score was not saved on this device.",
                      "آپ یہ باب پاس کر چکے ہیں۔ نمبر اس ڈیوائس پر محفوظ نہیں تھے۔",
                    )}
                  </p>
                )}
                {mark.attempts > 0 && (
                  <p>
                    {t("Attempts", "کوششیں")}: <bdi>{mark.attempts}</bdi>
                  </p>
                )}
                {mark.history.length > 0 && (
                  <details>
                    <summary>{t("Saved attempts", "محفوظ کوششیں")}</summary>
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">{t("Date", "تاریخ")}</th>
                          <th scope="col">{t("Score", "نتیجہ")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mark.history.map((attempt: MarkAttempt, i: number) => (
                          <tr key={i}>
                            <td>{date.format(attempt.at)}</td>
                            <td>
                              <bdi>{percent(attempt.score)}</bdi>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                )}
                {good.length > 0 && (
                  <>
                    <h3>{t("Lesson quizzes", "سبق کے کوئز")}</h3>
                    <ul>
                      {good.map(({ id, score }) => (
                        <li key={id}>
                          <a href={`#/lesson/${id}/quiz`}>
                            {t("Lesson", "سبق")} <bdi>{id}</bdi>
                          </a>{" "}
                          · <bdi>{percent(score)}</bdi>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {weak.length > 0 && (
                  <>
                    <h3>{t("Practise these again", "یہ دوبارہ پڑھیں")}</h3>
                    <ul>
                      {weak.map(({ id, score }) => (
                        <li key={id}>
                          <a href={`#/lesson/${id}`}>
                            {t("Lesson", "سبق")} <bdi>{id}</bdi>
                          </a>{" "}
                          · <bdi>{percent(score)}</bdi>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <p>
                  <a
                    className="my-marks-action"
                    href={`#/chapter/${number}/quiz`}
                  >
                    {mark.status === "not-tried"
                      ? t("Take the quiz", "کوئز دیں")
                      : t("Take the quiz again", "کوئز دوبارہ دیں")}
                  </a>
                </p>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
