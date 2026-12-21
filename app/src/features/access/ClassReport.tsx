import { useEffect } from "react";
import { createPortal } from "react-dom";
import constants from "../../../../contracts/constants.json";
import {
  studentStatus,
  statusLabel,
  type StudentStatus,
} from "./student-status";

export type ReportRow = {
  name: string;
  lessons: number;
  lessonCount: number;
  activities: number;
  quiz: number | null;
};

const colour: Record<StudentStatus, string> = {
  "not-started": "#94a3b8",
  learning: "#3b82f6",
  pending: "#a78bfa",
  "on-track": "#16a34a",
  attention: "#ea580c",
};
const bands = [
  { key: "0-39", from: 0, to: 0.4, colour: "#dc2626" },
  { key: "40-59", from: 0.4, to: 0.6, colour: "#ea580c" },
  { key: "60-79", from: 0.6, to: 0.8, colour: "#ca8a04" },
  { key: "80-100", from: 0.8, to: 1.01, colour: "#16a34a" },
];

/** A one-page class summary with colour charts. "Print" saves it as a PDF. Owner: Majid. */
export function ClassReport({
  className,
  rows,
  onClose,
  language,
  t,
}: {
  className: string;
  rows: ReportRow[];
  onClose: () => void;
  language: string;
  t: (en: string, ur: string) => string;
}) {
  useEffect(() => {
    document.body.classList.add("report-open");
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.classList.remove("report-open");
      window.removeEventListener("keydown", key);
    };
  }, [onClose]);
  const pct = (n: number) => Math.round(n * 100) + "%";
  const withStatus = rows.map((row) => ({
    ...row,
    status: studentStatus(
      row.lessons,
      row.activities,
      row.quiz,
      constants.PASS_THRESHOLD,
    ),
  }));
  const count = (s: StudentStatus) =>
    withStatus.filter((r) => r.status === s).length;
  const quizzes = withStatus.filter((r) => r.quiz !== null);
  const total = rows.length || 1;
  const progress = rows.length
    ? rows.reduce(
        (sum, r) => sum + (r.lessonCount ? r.lessons / r.lessonCount : 0),
        0,
      ) / rows.length
    : 0;
  const average = quizzes.length
    ? quizzes.reduce((sum, r) => sum + (r.quiz ?? 0), 0) / quizzes.length
    : null;
  const passed = quizzes.filter(
    (r) => (r.quiz ?? 0) >= constants.PASS_THRESHOLD,
  ).length;
  const attention = withStatus.filter((r) => r.status === "attention");
  const order: StudentStatus[] = [
    "on-track",
    "attention",
    "pending",
    "learning",
    "not-started",
  ];
  const biggest = Math.max(
    1,
    ...bands.map(
      (b) =>
        quizzes.filter((r) => (r.quiz ?? 0) >= b.from && (r.quiz ?? 0) < b.to)
          .length,
    ),
  );
  return createPortal(
    <div
      className="teacher-modal teacher-modal-tall report-portal"
      onClick={onClose}
    >
      <article
        className="teacher-modal-card class-report"
        lang={language}
        dir={language === "ur" ? "rtl" : "ltr"}
        role="dialog"
        aria-modal="true"
        aria-label={t("Class report", "کلاس رپورٹ")}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="class-report-head">
          <div>
            <h2>{t("Class report", "کلاس رپورٹ")}</h2>
            <p>
              {className} · {new Date().toLocaleDateString(language)}
            </p>
          </div>
          <div className="class-report-buttons">
            <button
              type="button"
              className="teacher-primary"
              onClick={() => window.print()}
            >
              {t("Print / Save as PDF", "پرنٹ / PDF محفوظ کریں")}
            </button>
            <button type="button" onClick={onClose}>
              {t("Close", "بند کریں")}
            </button>
          </div>
        </header>
        <dl className="class-report-tiles">
          <div>
            <dt>{t("Students", "طلبہ")}</dt>
            <dd>{rows.length}</dd>
          </div>
          <div>
            <dt>{t("Average lesson progress", "اوسط سبق پیش رفت")}</dt>
            <dd>{pct(progress)}</dd>
          </div>
          <div>
            <dt>{t("Average latest quiz", "اوسط تازہ کوئز")}</dt>
            <dd>{average === null ? "—" : pct(average)}</dd>
          </div>
          <div>
            <dt>{t("Passed the quiz", "کوئز میں کامیاب")}</dt>
            <dd>{quizzes.length ? `${passed} / ${quizzes.length}` : "—"}</dd>
          </div>
        </dl>
        <section aria-label={t("Where students are", "طلبہ کہاں ہیں")}>
          <h3>{t("Where students are", "طلبہ کہاں ہیں")}</h3>
          <div
            className="class-report-stack"
            role="img"
            aria-label={order
              .map((s) => `${statusLabel(s, t)} ${count(s)}`)
              .join(", ")}
          >
            {order.map((s) =>
              count(s) ? (
                <i
                  key={s}
                  style={{
                    width: (count(s) / total) * 100 + "%",
                    background: colour[s],
                  }}
                />
              ) : null,
            )}
          </div>
          <ul className="class-report-legend">
            {order.map((s) => (
              <li key={s}>
                <i style={{ background: colour[s] }} />
                {statusLabel(s, t)}: <b>{count(s)}</b>
              </li>
            ))}
          </ul>
        </section>
        <section aria-label={t("Quiz scores", "کوئز کے نمبر")}>
          <h3>{t("Quiz scores", "کوئز کے نمبر")}</h3>
          {quizzes.length === 0 ? (
            <p>{t("No quiz results yet.", "ابھی کوئی کوئز نتیجہ نہیں۔")}</p>
          ) : (
            <div className="class-report-bars">
              {bands.map((b) => {
                const n = quizzes.filter(
                  (r) => (r.quiz ?? 0) >= b.from && (r.quiz ?? 0) < b.to,
                ).length;
                return (
                  <div key={b.key}>
                    <span dir="ltr">{b.key}%</span>
                    <meter
                      min={0}
                      max={biggest}
                      value={n}
                      aria-label={`${b.key}%: ${n}`}
                      style={{ ["--bar" as string]: b.colour }}
                    />
                    <b>{n}</b>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        {attention.length > 0 && (
          <section>
            <h3>{t("Needs attention", "توجہ درکار")}</h3>
            <p>
              {attention
                .map((r) => `${r.name} (${pct(r.quiz ?? 0)})`)
                .join("، ")}
            </p>
          </section>
        )}
        <div className="teacher-workspace-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("Student", "طالب علم")}</th>
                <th scope="col">{t("Lessons", "اسباق")}</th>
                <th scope="col">{t("Activities", "سرگرمیاں")}</th>
                <th scope="col">{t("Latest quiz", "تازہ کوئز")}</th>
                <th scope="col">{t("Status", "حالت")}</th>
              </tr>
            </thead>
            <tbody>
              {withStatus.map((r, i) => (
                <tr key={i}>
                  <th scope="row">{r.name}</th>
                  <td>
                    {r.lessons}/{r.lessonCount}
                  </td>
                  <td>{r.activities}</td>
                  <td
                    style={{
                      color:
                        r.quiz === null
                          ? undefined
                          : r.quiz >= constants.PASS_THRESHOLD
                            ? "var(--report-pass, #166534)"
                            : "var(--report-attention, #b45309)",
                      fontWeight: 700,
                    }}
                  >
                    {r.quiz === null ? "—" : pct(r.quiz)}
                  </td>
                  <td>
                    <span
                      className="teacher-workspace-badge"
                      style={{
                        background: colour[r.status] + "22",
                        color: "inherit",
                        borderInlineStart: "4px solid " + colour[r.status],
                      }}
                    >
                      {statusLabel(r.status, t)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </div>,
    document.body,
  );
}
