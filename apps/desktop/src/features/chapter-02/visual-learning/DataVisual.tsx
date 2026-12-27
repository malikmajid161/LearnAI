// Renders editable evidence controls and computed results. Owner: Majid.
import { useState } from "react";
import { type Language, ui } from "../content";
import {
  attendanceTotal,
  characterCount,
  pixels,
  predict,
  evaluate,
  inspect,
  recycling,
  containers,
  qualityRows,
  gardenTest,
  type Sample,
} from "../data/models";
/** Evidence Lab at this module boundary. */
export function EvidenceLab({
  lesson,
  lang,
  clock = 0,
  editable = true,
  view = "overview",
}: {
  lesson: number;
  lang: Language;
  clock?: number;
  editable?: boolean;
  view?: string;
}) {
  const ur = lang === "ur",
    t = (en: string, ar: string) => (ur ? ar : en);
  const [message, setMessage] = useState("Science fair starts at nine"),
    [side, setSide] = useState(8),
    [count, setCount] = useState(24),
    [rate, setRate] = useState(8000),
    [mode, setMode] = useState(
      ["missing", "duplicates", "labels", "explore"].includes(view)
        ? ({ duplicates: "duplicate", labels: "wrong", explore: "coverage" }[
            view
          ] ?? view)
        : "sun",
    ),
    [rows, setRows] = useState<Sample[]>(
      recycling.map((r, i) => ({
        ...r,
        label: view === "explore" && i === 0 ? "can" : r.label,
      })),
    ),
    [x, setX] = useState(2.5),
    [y, setY] = useState(7.5);
  const data = lesson === 2 ? rows : qualityRows(mode),
    details = inspect(data),
    answer = predict(data, x, y),
    test = evaluate(data, lesson === 2 ? containers : gardenTest);
  const name = (v: string) =>
    ({
      bottle: t("Bottle", "بوتل"),
      can: t("Can", "کین"),
      healthy: t("Healthy", "صحت مند"),
      damaged: t("Damaged", "خراب"),
      unknown: t("No usable examples", "قابل استعمال مثال نہیں"),
    })[v] ?? v;
  if (lesson === 1)
    return (
      <div className="c2-evidence">
        <div className="c2-inputs">
          <article>
            <span className="c2-tag">Aa</span>
            <h3>{t("Invitation · text", "دعوت · متن")}</h3>
            <label>
              {t("Message", "پیغام")}
              <input
                disabled={!editable}
                value={message}
                maxLength={100}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
            <strong>
              {characterCount(message)} {t("characters", "حروف")}
            </strong>
          </article>
          <article>
            <span className="c2-tag">▦</span>
            <h3>{t("Poster · image", "پوسٹر · تصویر")}</h3>
            <svg
              viewBox="0 0 180 100"
              role="img"
              aria-label={t("Poster pixel grid", "پوسٹر کے پکسلز")}
            >
              <rect width="180" height="100" rx="8" fill="#e8e0f5" />
              {Array.from({ length: side * side }, (_, i) => (
                <rect
                  key={i}
                  x={40 + ((i % side) * 90) / side}
                  y={5 + (Math.floor(i / side) * 90) / side}
                  width={90 / side - 1}
                  height={90 / side - 1}
                  fill={
                    ((i % side) + Math.floor(i / side)) % 3 === 0
                      ? "#5a378c"
                      : "#b2a0d2"
                  }
                />
              ))}
            </svg>
            <label>
              {t("Grid width and height", "چوڑائی اور اونچائی")}
              <input
                disabled={!editable}
                type="range"
                min="4"
                max="16"
                value={side}
                onChange={(e) => setSide(+e.target.value)}
              />
            </label>
            <strong>
              {side} × {side} = {pixels(side)} {t("pixels", "پکسلز")}
            </strong>
          </article>
          <article>
            <span className="c2-tag">≋</span>
            <h3>{t("Announcement · audio", "اعلان · آواز")}</h3>
            <svg
              viewBox="0 0 240 90"
              role="img"
              aria-label={t(
                "Illustrative audio waveform",
                "آواز کی وضاحتی لہر",
              )}
            >
              {Array.from({ length: 48 }, (_, i) => {
                const h = 8 + Math.abs(Math.sin(i * 0.7 + clock / 700)) * 60;
                return (
                  <rect
                    key={i}
                    x={i * 5}
                    y={45 - h / 2}
                    width="3"
                    height={h}
                    rx="1.5"
                    fill="#6c4a99"
                  />
                );
              })}
            </svg>
            <label>
              {t("Samples each second", "ہر سیکنڈ میں نمونے")}
              <select
                disabled={!editable}
                value={rate}
                onChange={(e) => setRate(+e.target.value)}
              >
                <option value={8000}>8,000 Hz</option>
                <option value={16000}>16,000 Hz</option>
              </select>
            </label>
            <strong>
              3 s × {rate.toLocaleString()} = {(3 * rate).toLocaleString()}
            </strong>
            <small>
              {t(
                "Illustrative 3-second signal, not a speech recogniser.",
                "تین سیکنڈ کی وضاحتی لہر، آواز پہچاننے والا ماڈل نہیں۔",
              )}
            </small>
          </article>
          <article>
            <span className="c2-tag">123</span>
            <h3>{t("Attendance · table", "حاضری · جدول")}</h3>
            <table>
              <thead>
                <tr>
                  <th>{t("Session", "نشست")}</th>
                  <th>{t("Visitors", "افراد")}</th>
                </tr>
              </thead>
              <tbody>
                {[count, 18, 30].map((n, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <label>
              {t("Session 1 visitors", "پہلی نشست کے افراد")}
              <input
                disabled={!editable}
                type="range"
                min="0"
                max="60"
                value={count}
                onChange={(e) => setCount(+e.target.value)}
              />
            </label>
            <strong>
              {t("Total", "کل")}: {attendanceTotal([count, 18, 30])}
            </strong>
          </article>
        </div>
        <p className="c2-insight">
          {t(
            "The information changes the calculation. These representations are inputs, not a trained AI model.",
            "معلومات بدلنے سے حساب بدلتا ہے۔ یہ معلومات کی صورتیں ہیں، تربیت یافتہ ماڈل نہیں۔",
          )}
        </p>
      </div>
    );
  return (
    <div className="c2-evidence">
      {lesson === 3 && (
        <div
          className="c2-toolbar"
          aria-label={t("Data condition", "ڈیٹا کی حالت")}
        >
          {[
            ["sun", "Sun only", "صرف دھوپ"],
            ["missing", "Missing value", "گم قدر"],
            ["duplicate", "Duplicate row", "دہرائی ہوئی قطار"],
            ["wrong", "Wrong label", "غلط لیبل"],
            ["coverage", "Add shade examples", "سائے کی مثالیں شامل کریں"],
          ].map(([v, a, b]) => (
            <button
              disabled={!editable}
              key={v}
              aria-pressed={mode === v}
              onClick={() => setMode(v)}
            >
              {t(a, b)}
            </button>
          ))}
        </div>
      )}
      <div className="c2-model-grid">
        <div>
          <svg
            className="c2-plot"
            viewBox="0 0 360 290"
            role="img"
            aria-label={t(
              "Feature plot and current test point",
              "خصوصیات کا نقشہ اور نئی مثال",
            )}
          >
            <rect
              x="30"
              y="12"
              width="300"
              height="240"
              rx="12"
              fill="#f6f2fb"
            />
            {[0, 2, 4, 6, 8, 10].map((n) => (
              <g key={n}>
                <path
                  d={`M ${30 + n * 30} 12 V 252 M 30 ${252 - n * 24} H 330`}
                  stroke="#ddd4ea"
                />
                <text x={30 + n * 30} y="270" textAnchor="middle" fontSize="14">
                  {n}
                </text>
              </g>
            ))}
            {details.usable.map((r, i) => (
              <g key={r.id + i}>
                <circle
                  cx={30 + r.x! * 30}
                  cy={252 - r.y! * 24}
                  r="9"
                  fill={
                    r.label === "bottle" || r.label === "healthy"
                      ? "#604191"
                      : "#b16d39"
                  }
                />
                <text
                  x={30 + r.x! * 30}
                  y={235 - r.y! * 24}
                  fontSize="14"
                  textAnchor="middle"
                >
                  {r.id}
                </text>
              </g>
            ))}
            <circle
              cx={30 + x * 30}
              cy={252 - y * 24}
              r="13"
              fill="none"
              stroke="#008c82"
              strokeWidth="3"
            />
            <path
              d={`M ${30 + x * 30 - 5} ${252 - y * 24} h 10 M ${30 + x * 30} ${252 - y * 24 - 5} v 10`}
              stroke="#008c82"
              strokeWidth="2"
            />
          </svg>
          <p>
            {lesson === 2
              ? t(
                  "X: width · Y: height. Can and bottle sizes are made-up drawing measurements.",
                  "افقی: چوڑائی · عمودی: اونچائی۔ کین اور بوتل کی پیمائشیں فرضی تصویر کی ہیں۔",
                )
              : t(
                  "X: width · Y: height. Leaf axes are synthetic drawing measurements.",
                  "افقی: چوڑائی · عمودی: اونچائی۔ پتے کی پیمائشیں فرضی تصویر کی ہیں۔",
                )}
          </p>
          <div className="c2-two-controls">
            {[
              ["x", x, setX],
              ["y", y, setY],
            ].map(([key, value, set]) => (
              <label key={key as string}>
                {key as string}: {value as number}
                <input
                  disabled={!editable}
                  type="range"
                  min="0"
                  max="10"
                  step=".5"
                  value={value as number}
                  onChange={(e) =>
                    (set as (n: number) => void)(+e.target.value)
                  }
                />
              </label>
            ))}
          </div>
        </div>
        <div>
          <h3>{t("Teaching evidence", "سکھانے کی مثالیں")}</h3>
          <div className="c2-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>X</th>
                  <th>Y</th>
                  <th>{t("Label", "لیبل")}</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r, i) => (
                  <tr key={r.id + i}>
                    <td>{r.id}</td>
                    <td>{r.x ?? "—"}</td>
                    <td>{r.y ?? "—"}</td>
                    <td>
                      {lesson === 2 ? (
                        <select
                          disabled={!editable}
                          aria-label={`${t("Label", "لیبل")} ${r.id}`}
                          value={r.label}
                          onChange={(e) =>
                            setRows(
                              rows.map((a, j) =>
                                i === j ? { ...a, label: e.target.value } : a,
                              ),
                            )
                          }
                        >
                          <option value="bottle">{name("bottle")}</option>
                          <option value="can">{name("can")}</option>
                        </select>
                      ) : (
                        name(r.label)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="c2-live-result" aria-live="polite">
            <small>
              {t("NEAREST-EXAMPLE PREDICTION", "قریب ترین مثال کا جواب")}
            </small>
            <strong>{name(answer.label)}</strong>
            <span>
              {t("Closest example", "قریب مثال")}: {answer.nearest ?? "—"} ·{" "}
              {t("Distance", "فاصلہ")}: {answer.distance?.toFixed(2) ?? "—"}
            </span>
          </div>
        </div>
      </div>
      <div className="c2-metrics">
        <article>
          <span>{t("Usable rows", "قابل استعمال قطاریں")}</span>
          <strong>{details.usable.length}</strong>
        </article>
        <article>
          <span>{t("Missing / duplicated", "نامکمل / نقل")}</span>
          <strong>
            {details.missing} / {details.duplicates}
          </strong>
        </article>
        {Object.entries(test.groups).map(([group, v]) => (
          <article key={group}>
            <span>
              {group === "sun"
                ? t("Sun tests", "دھوپ کی جانچ")
                : group === "shade"
                  ? t("Shade tests", "سائے کی جانچ")
                  : t("Held-out tests", "الگ جانچ")}
            </span>
            <strong>
              {v.correct}/{v.total} · {Math.round((100 * v.correct) / v.total)}%
            </strong>
          </article>
        ))}
      </div>
      <p className="c2-insight">
        {t(
          "Predictions and test scores are recomputed from the current rows. The same held-out examples are used for every comparison.",
          "جواب اور اسکور موجودہ مثالوں سے دوبارہ نکلتے ہیں۔ ہر موازنے میں جانچ کی مثالیں وہی رہتی ہیں۔",
        )}
      </p>
      <button
        onClick={() => {
          setRows(recycling.map((r) => ({ ...r })));
          setMode("sun");
          setX(2.5);
          setY(7.5);
        }}
      >
        {ui("reset", lang)}
      </button>
    </div>
  );
}
