// Renders the focused Chapter 2 guided visual from current evidence. Owner: Majid.
import { SceneIcon } from "./SceneIcon";
import { type Language, ui } from "../content";
import {
  characterCount,
  pixels,
  attendanceTotal,
  recycling,
  predict,
  qualityRows,
  evaluate,
  gardenTest,
  inspect,
  type Sample,
} from "../data/models";
/** Container Picture at this module boundary. */
export function ContainerPicture({ item }: { item: Sample }) {
  const width = 24 + (item.x ?? 2) * 4,
    height = 34 + (item.y ?? 2) * 6,
    bottle = item.label === "bottle";
  return (
    <svg viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="70" cy="122" rx="40" ry="6" fill="#ded5e8" />
      <path
        d={
          bottle
            ? `M ${70 - width / 4} ${120 - height} v -12 h ${width / 2} v 12 l ${width / 4} 14 v ${height - 14} q 0 5 -5 5 h ${-width + 10} q -5 0 -5 -5 v ${-height + 14} z`
            : `M ${70 - width / 2} ${120 - height} q ${width / 2} -12 ${width} 0 v ${height} q ${-width / 2} 12 ${-width} 0 z`
        }
        fill={bottle ? "#b5cbbf" : "#a7adc6"}
        stroke="#526d64"
        strokeWidth="2"
      />
      <path
        d={`M 63 ${Math.max(35, 130 - height)} v ${Math.max(10, height - 28)}`}
        stroke="#eef5f1"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
/** Scene at this module boundary. */
export function Scene({
  lesson,
  view,
  lang,
  clock,
  duration = 12000,
}: {
  lesson: number;
  view: string;
  lang: Language;
  clock: number;
  duration?: number;
}) {
  const t = (en: string, ur: string) => (lang === "ur" ? ur : en);
  if (lesson === 1) {
    const types = [
      {
        id: "text",
        name: t("Written invitation", "دعوت کا پیغام"),
        icon: "Aa",
      },
      { id: "image", name: t("Event poster", "تقریب کا پوسٹر"), icon: "▦" },
      {
        id: "audio",
        name: t("Announcement recording", "اعلان کی ریکارڈنگ"),
        icon: "≋",
      },
      { id: "numbers", name: t("Visitor list", "افراد کی فہرست"), icon: "123" },
    ];
    const focus = types.find((v) => v.id === view);
    return (
      <div className="c2-simple-scene">
        <div className="c2-desk-label">
          {t(
            "SCIENCE FAIR · INFORMATION DESK",
            "سائنسی نمائش · معلومات کا مرکز",
          )}
        </div>
        {!focus && view !== "table" ? (
          <div className="c2-source-cards">
            {types.map((s, i) => (
              <article key={s.id} style={{ animationDelay: `${i * 160}ms` }}>
                <SceneIcon
                  name={s.id as "text" | "image" | "audio" | "numbers"}
                />
                <strong>{s.name}</strong>
                <small>{i + 1}</small>
              </article>
            ))}
          </div>
        ) : (
          <article className="c2-focus-card">
            <span className="eyebrow">
              {focus?.name ??
                t("One row for each session", "ہر نشست کی الگ قطار")}
            </span>
            {view === "text" ? (
              <>
                <blockquote>
                  {t(
                    "Science fair starts at nine",
                    "سائنسی نمائش نو بجے شروع ہوگی",
                  )}
                </blockquote>
                <div className="c2-number-result">
                  <b>{characterCount("Science fair starts at nine")}</b>
                  <span>
                    {t(
                      "characters in the English message",
                      "انگریزی پیغام میں حروف",
                    )}
                  </span>
                </div>
              </>
            ) : view === "image" ? (
              <>
                <svg
                  viewBox="0 0 300 200"
                  role="img"
                  aria-label={t(
                    "Eight by eight poster pixel grid",
                    "آٹھ ضرب آٹھ پوسٹر کی گرڈ",
                  )}
                >
                  {Array.from({ length: 64 }, (_, i) => (
                    <rect
                      key={i}
                      x={70 + (i % 8) * 20}
                      y={20 + Math.floor(i / 8) * 20}
                      width="18"
                      height="18"
                      rx="2"
                      fill={
                        ((i % 8) + Math.floor(i / 8)) % 3
                          ? "#b3a0cb"
                          : "#60418a"
                      }
                    />
                  ))}
                </svg>
                <div className="c2-number-result">
                  <b>8 × 8 = {pixels(8)}</b>
                  <span>{t("pixels", "پکسلز")}</span>
                </div>
              </>
            ) : view === "audio" ? (
              <>
                <svg
                  viewBox="0 0 400 140"
                  role="img"
                  aria-label={t(
                    "Illustrative changing sound waveform",
                    "آواز کی وضاحتی لہر",
                  )}
                >
                  {Array.from({ length: 60 }, (_, i) => {
                    const h =
                      12 + Math.abs(Math.sin(i * 0.6 + clock / 600)) * 90;
                    return (
                      <rect
                        key={i}
                        x={20 + i * 6}
                        y={70 - h / 2}
                        width="4"
                        height={h}
                        rx="2"
                        fill="#76549e"
                      />
                    );
                  })}
                </svg>
                <div className="c2-number-result">
                  <b>3 × 8,000 = 24,000</b>
                  <span>{t("sound measurements", "آواز کی پیمائشیں")}</span>
                </div>
              </>
            ) : (
              <>
                <table>
                  <thead>
                    <tr>
                      <th>{t("Session", "نشست")}</th>
                      <th>{t("Visitors", "افراد")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[24, 18, 30].map((n, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td>{n}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="c2-number-result">
                  <b>24 + 18 + 30 = {attendanceTotal([24, 18, 30])}</b>
                  <span>{t("visitors recorded", "درج افراد")}</span>
                </div>
              </>
            )}
          </article>
        )}
        <p className="c2-scene-prompt">
          {focus
            ? t(
                "What information does this source preserve?",
                "اس ذریعے میں کون سی معلومات محفوظ ہیں؟",
              )
            : t(
                "Same event. Different kinds of information.",
                "تقریب ایک ہے، معلومات کی قسمیں الگ ہیں۔",
              )}
        </p>
      </div>
    );
  }
  if (lesson === 2)
    return (
      <RecyclingWorkshop
        view={view}
        lang={lang}
        clock={clock}
        duration={duration}
      />
    );
  const mode =
      (
        {
          missing: "missing",
          duplicates: "duplicate",
          labels: "wrong",
          explore: "coverage",
        } as Record<string, string>
      )[view] ?? "sun",
    rows = qualityRows(mode),
    quality = inspect(rows),
    tests = evaluate(rows, gardenTest);
  return (
    <div className="c2-simple-scene">
      <div className="c2-desk-label">
        {t(
          "SCHOOL GARDEN · CHECK THE EVIDENCE",
          "اسکول کا باغ · معلومات جانچیں",
        )}
      </div>
      <div className="c2-garden-groups">
        {["sun", "shade"].map((group) => (
          <article key={group}>
            <div className={`c2-leaf-picture ${group}`} aria-hidden="true">
              <svg viewBox="0 0 160 120">
                <path
                  d="M35 98 Q20 25 130 18 Q148 96 35 98 Z"
                  fill={group === "sun" ? "#b5c8ad" : "#849e9a"}
                  stroke="#526e61"
                  strokeWidth="3"
                />
                <path
                  d="M30 105 122 30 M65 75 64 40 M87 56 120 60"
                  stroke="#526e61"
                  strokeWidth="3"
                  fill="none"
                />
              </svg>
            </div>
            <strong>
              {group === "sun"
                ? t("Sun leaves", "دھوپ کے پتے")
                : t("Shade leaves", "سائے کے پتے")}
            </strong>
            <span>
              {t("Teaching examples", "سکھانے کی مثالیں")}:{" "}
              {quality.usable.filter((r) => r.group === group).length}
            </span>
            <div className="c2-group-score">
              <b>
                {tests.groups[group].correct}/{tests.groups[group].total}
              </b>
              <span>{t("new tests correct", "نئی جانچ میں درست")}</span>
            </div>
          </article>
        ))}
      </div>
      {["missing", "duplicates", "labels"].includes(view) && (
        <p className="c2-fault-callout">
          {mode === "missing"
            ? t(
                "Missing measurement: 1 row excluded. Blank is not zero.",
                "ایک پیمائش گم ہے، قطار الگ ہے۔ خالی کا مطلب صفر نہیں۔",
              )
            : mode === "duplicate"
              ? t(
                  "Copied record: 1 duplicate excluded. No new leaf was added.",
                  "ایک نقل الگ ہے۔ نیا پتا شامل نہیں ہوا۔",
                )
              : t(
                  "sun-h1 has an incorrect label. Verify the answer against the original observation.",
                  "sun-h1 کا لیبل غلط ہے۔ اصل مشاہدے سے جواب کی تصدیق کریں۔",
                )}
        </p>
      )}
      <p className="c2-scene-prompt">
        {mode === "coverage"
          ? t(
              "Shade teaching examples added. The separate test leaves did not change.",
              "سائے کی مثالیں شامل ہوئیں۔ جانچ کے پتے نہیں بدلے۔",
            )
          : t(
              "Inspect both groups. A total score can hide a missing condition.",
              "دونوں گروپ دیکھیں۔ کل اسکور کم نمائندگی والی حالت چھپا سکتا ہے۔",
            )}
      </p>
    </div>
  );
}

/** One continuous pickup, comparison and placement on the narration clock. */
export function recyclingMotion(clock: number, duration: number) {
  const p = Math.max(0, Math.min(1, clock / Math.max(1, duration)));
  const ease = (v: number) => {
    const x = Math.max(0, Math.min(1, v));
    return x * x * (3 - 2 * x);
  };
  return {
    p,
    step: Math.min(3, Math.floor(p * 4)),
    travel: ease((p - 0.52) / 0.3),
    y: 255 - 112 * ease((p - 0.12) / 0.2) + 122 * ease((p - 0.82) / 0.15),
  };
}
function RecyclingWorkshop({
  view,
  lang,
  clock,
  duration,
}: {
  view: string;
  lang: Language;
  clock: number;
  duration: number;
}) {
  const m = recyclingMotion(clock, duration);
  const examples = recycling.map((r, i) => ({
    ...r,
    label: view === "explore" && i === 0 ? "can" : r.label,
  }));
  const answer = predict(examples, 2.5, 7.5);
  const steps = [
    "workshopObserve",
    "workshopLabel",
    "workshopCompare",
    "workshopSort",
  ] as const;
  const tx = (key: Parameters<typeof ui>[0]) => ui(key, lang);
  const x = 226 + ((answer.label === "bottle" ? 628 : 748) - 226) * m.travel;
  return (
    <div className="c2-workshop">
      <div className="c2-workshop-top">
        <strong>{tx("workshopTitle")}</strong>
        <span>{tx(steps[m.step])}</span>
      </div>
      <svg
        viewBox="0 0 900 390"
        role="img"
        aria-label={tx(steps[m.step])}
        className="c2-workshop-stage"
      >
        <rect width="900" height="390" rx="16" fill="#dce8ed" />
        <path d="M0 322H900V390H0Z" fill="#beced5" />
        <rect
          x="30"
          y="32"
          width="136"
          height="148"
          rx="12"
          fill="#b4d9df"
          stroke="#f8fbfd"
          strokeWidth="8"
        />
        <path d="M98 34V178M34 106H162" stroke="#f8fbfd" strokeWidth="6" />
        <circle cx="130" cy="65" r="16" fill="#f4d58a" />
        <rect x="188" y="280" width="370" height="16" rx="8" fill="#7589a3" />
        <path d="M212 296V355M534 296V355" stroke="#556a82" strokeWidth="10" />
        <g transform={`translate(${x - 226} 0)`}>
          <ellipse cx="175" cy="362" rx="40" ry="7" fill="#a0b3be" />
          <path
            d={`M162 284L${157 + Math.sin(m.travel * Math.PI * 6) * 9} 350M184 284L${193 - Math.sin(m.travel * Math.PI * 6) * 9} 350`}
            stroke="#344d66"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path d="M150 220Q174 208 198 222L194 287H153Z" fill="#567c88" />
          <path
            d="M150 228L134 258L145 278"
            stroke="#ba886b"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={`M194 228Q218 226 ${218} ${Math.min(275, m.y + 18)}`}
            stroke="#ba886b"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
          />
          <rect x="165" y="196" width="18" height="22" rx="6" fill="#ba886b" />
          <ellipse cx="174" cy="178" rx="25" ry="31" fill="#d9a582" />
          <path
            d="M149 175Q143 138 177 141Q205 141 200 176L189 158Q167 168 155 158Z"
            fill="#283d4c"
          />
          <g fill="#263c4d">
            <circle cx="165" cy="178" r="2.5" />
            <circle cx="184" cy="178" r="2.5" />
          </g>
          <path
            d="M168 193Q175 197 182 192"
            fill="none"
            stroke="#885e4e"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M151 354H164M187 354H201"
            stroke="#263c4d"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </g>
        {[628, 748].map((bx, i) => (
          <g key={bx}>
            <path
              d={`M${bx - 42} 280h84l-8 76h-68z`}
              fill={i ? "#6f91b2" : "#69a99a"}
            />
            <rect
              x={bx - 48}
              y="272"
              width="96"
              height="14"
              rx="6"
              fill={i ? "#466984" : "#3c786b"}
            />
            <text
              x={bx}
              y="324"
              textAnchor="middle"
              fill="#fff"
              fontSize="16"
              fontWeight="700"
            >
              {tx(i ? "workshopCan" : "workshopBottle")}
            </text>
          </g>
        ))}
        <g transform="translate(814 210)">
          <ellipse cy="150" rx="32" ry="6" fill="#a0b3be" />
          <path
            d="M-17 100V141M17 100V141"
            stroke="#436c7c"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <rect
            x="-28"
            y="40"
            width="56"
            height="66"
            rx="16"
            fill="#eaf4f5"
            stroke="#548291"
            strokeWidth="3"
          />
          <path
            d="M-26 55L-48 72L-63 62"
            fill="none"
            stroke="#548291"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <rect
            x="-32"
            y="-9"
            width="64"
            height="48"
            rx="16"
            fill="#d4e8e9"
            stroke="#548291"
            strokeWidth="3"
          />
          <rect x="-23" width="46" height="24" rx="10" fill="#304c61" />
          <circle cx="-11" cy="12" r="4" fill="#9ee3d0" />
          <circle cx="11" cy="12" r="4" fill="#9ee3d0" />
          <path d="M0-9V-20" stroke="#548291" strokeWidth="3" />
          <circle cy="-24" r="5" fill="#bc9ae2" />
        </g>
        <g transform={`translate(${x} ${m.y})`}>
          <path
            d="M-8-45H8V-31L18-18V20H-18V-18L-8-31Z"
            fill="#98c4b3"
            stroke="#3c786b"
            strokeWidth="2"
          />
          <path
            d="M-9-15V12"
            stroke="#e3f3ec"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
        {m.p > 0.3 && (
          <g>
            <rect
              x="320"
              y="58"
              width="260"
              height="80"
              rx="12"
              fill="#fafbfe"
            />
            <text
              x="450"
              y="88"
              textAnchor="middle"
              fontSize="14"
              fill="#5c5570"
            >
              {tx("workshopNew")} · 2.5 × 7.5
            </text>
            <text
              x="450"
              y="118"
              textAnchor="middle"
              fontSize="18"
              fontWeight="700"
              fill="#473066"
            >
              {m.p > 0.72
                ? tx(
                    answer.label === "bottle"
                      ? "workshopBottle"
                      : "workshopCan",
                  )
                : tx("workshopCompare")}
            </text>
          </g>
        )}
      </svg>
      <div className="c2-workshop-evidence">
        <span>{tx("workshopExamples")}</span>
        {examples.map((r) => (
          <span key={r.id}>
            {r.id} ·{" "}
            {tx(r.label === "bottle" ? "workshopBottle" : "workshopCan")} ·{" "}
            {r.x} × {r.y}
          </span>
        ))}
      </div>
      <p className="c2-scene-prompt">
        {tx(view === "explore" ? "workshopChanged" : "workshopLimit")}
      </p>
    </div>
  );
}
