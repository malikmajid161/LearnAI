import { useEffect, type ReactNode } from "react";
import {
  engagement,
  formatDuration,
  onLesson,
  type LessonTime,
} from "./learning-time";

export type DetailRow = {
  lesson: string;
  done: boolean | null;
  time?: LessonTime;
};
const empty: LessonTime = {
  watched: 0,
  active: 0,
  idle: 0,
  away: 0,
  touches: 0,
  last: 0,
};

/** One student's progress and time, opened when the teacher taps the student. Owner: Majid. */
export function StudentDetail({
  name,
  id,
  rows,
  activities,
  quiz,
  lastActive,
  doneCount,
  onClose,
  actions,
  t,
}: {
  name: string;
  id: string;
  rows: DetailRow[];
  activities: number;
  quiz: number | null;
  lastActive: number;
  doneCount?: number;
  onClose: () => void;
  /** Extra buttons for the teacher, such as clearing this student's results. */
  actions?: ReactNode;
  t: (en: string, ur: string) => string;
}) {
  const sum = rows.reduce(
    (a, r) => ({
      watched: a.watched + (r.time?.watched ?? 0),
      active: a.active + (r.time?.active ?? 0),
      idle: a.idle + (r.time?.idle ?? 0),
      away: a.away + (r.time?.away ?? 0),
      touches: a.touches + (r.time?.touches ?? 0),
      last: 0,
    }),
    { ...empty },
  );
  const done = doneCount ?? rows.filter((r) => r.done).length;
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  const engagementPct = (n: number) => n < 1 && n >= .995 ? "99%" : pct(n);
  const total = onLesson(sum);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  const showId = !/^[0-9a-f]{16,}$/i.test(id);
  return (
    <div className="teacher-modal teacher-modal-tall" onClick={onClose}>
      <section
        className="student-detail teacher-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-detail-title"
        data-testid="student-detail"
        onClick={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <h2 id="student-detail-title">{name}</h2>
            {showId && <p dir="ltr">{id}</p>}
          </div>
          <button type="button" onClick={onClose}>
            {t("Close", "بند کریں")}
          </button>
        </header>
        <dl className="student-detail-totals">
          <div>
            <dt>{t("Lessons done", "مکمل اسباق")}</dt>
            <dd>
              {done}/{rows.length}
            </dd>
          </div>
          <div>
            <dt>{t("Time on lessons", "اسباق پر وقت")}</dt>
            <dd>{formatDuration(total)}</dd>
          </div>
          <div>
            <dt>{t("Watched the story", "کہانی دیکھی")}</dt>
            <dd>{formatDuration(sum.watched)}</dd>
          </div>
          <div>
            <dt>{t("Idle", "غیر فعال")}</dt>
            <dd>{formatDuration(sum.idle)}</dd>
          </div>
          <div>
            <dt>{t("Away from the lesson", "سبق سے دور")}</dt>
            <dd>{formatDuration(sum.away)}</dd>
          </div>
          <div>
            <dt>{t("Engagement", "دلچسپی")}</dt>
            <dd data-testid="engagement-total">
              {total ? engagementPct(engagement(sum)) : "—"}
            </dd>
          </div>
          <div>
            <dt>{t("Activities", "سرگرمیاں")}</dt>
            <dd>{activities}</dd>
          </div>
          <div>
            <dt>{t("Latest quiz", "تازہ کوئز")}</dt>
            <dd>{quiz === null ? "—" : pct(quiz)}</dd>
          </div>
          <div>
            <dt>{t("Last active", "آخری بار")}</dt>
            <dd>{lastActive ? new Date(lastActive).toLocaleString() : "—"}</dd>
          </div>
        </dl>
        <div
          className="teacher-workspace-table-wrap"
          role="region"
          tabIndex={0}
          aria-label={t("Time by lesson", "ہر سبق پر وقت")}
        >
          <table>
            <thead>
              <tr>
                <th scope="col">{t("Lesson", "سبق")}</th>
                <th scope="col">{t("Status", "حالت")}</th>
                <th scope="col">{t("Time", "وقت")}</th>
                <th scope="col">{t("Watched", "دیکھا")}</th>
                <th scope="col">{t("Active", "سرگرم")}</th>
                <th scope="col">{t("Idle", "غیر فعال")}</th>
                <th scope="col">{t("Away", "دور")}</th>
                <th scope="col">{t("Engagement", "دلچسپی")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ lesson, done: finished, time }) => {
                const tm = time ?? empty;
                const spent = onLesson(tm);
                const low = spent >= 60 && engagement(tm) < 0.5;
                return (
                  <tr key={lesson}>
                    <th scope="row">
                      <bdi>{lesson}</bdi>
                    </th>
                    <td>
                      {finished
                        ? t("Done", "مکمل")
                        : spent
                          ? t("Started", "شروع کیا")
                          : t("Not started", "شروع نہیں")}
                    </td>
                    <td>{spent ? formatDuration(spent) : "—"}</td>
                    <td>{spent ? formatDuration(tm.watched) : "—"}</td>
                    <td>{spent ? formatDuration(tm.active) : "—"}</td>
                    <td>{spent ? formatDuration(tm.idle) : "—"}</td>
                    <td>{spent ? formatDuration(tm.away) : "—"}</td>
                    <td>
                      {spent ? engagementPct(engagement(tm)) : "—"}
                      {low && (
                        <span
                          className="teacher-workspace-badge"
                          data-status="attention"
                        >
                          {t("Low", "کم")}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="student-detail-note">
          {t(
            "Engagement estimates time spent watching or interacting. After 45 seconds without input, the story pauses and idle time starts. Switching away counts as Away. These signals cannot confirm attention.",
            "دلچسپی کا اندازہ کہانی دیکھنے اور سبق میں حصہ لینے کے وقت سے ہوتا ہے۔ ۴۵ سیکنڈ تک کوئی عمل نہ ہو تو کہانی رک جاتی ہے اور غیر فعال وقت شروع ہو جاتا ہے۔ دوسری ونڈو میں گزرا وقت الگ گنا جاتا ہے۔ یہ توجہ کا حتمی ثبوت نہیں ہے۔",
          )}
        </p>
        {actions && <div className="student-detail-actions">{actions}</div>}
      </section>
    </div>
  );
}
