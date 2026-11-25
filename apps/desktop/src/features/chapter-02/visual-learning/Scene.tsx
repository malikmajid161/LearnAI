// Renders the focused Chapter 2 guided visual from current evidence. Owner: Majid.
import { SceneIcon } from "./SceneIcon";
import { type Language } from "../content";
import {
  characterCount,
  pixels,
  attendanceTotal,
  recycling,
  containers,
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
}: {
  lesson: number;
  view: string;
  lang: Language;
  clock: number;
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
  if (lesson === 2) {
    const examples = recycling.map((r, i) => ({
        ...r,
        label: view === "explore" && i === 0 ? "can" : r.label,
      })),
      result = predict(examples, 2.5, 7.5);
    return (
      <div className="c2-simple-scene">
        <div className="c2-desk-label">
          {t(
            "RECYCLING STATION · SORT BOTTLES AND CANS",
            "ری سائیکلنگ کا مرکز · بوتل اور کین الگ کریں",
          )}
        </div>
        {["overview", "coverage", "bridge"].includes(view) ? (
          <div className="c2-container-cards">
            {examples.map((r, i) => (
              <article key={r.id}>
                <ContainerPicture
                  item={{ ...r, label: i < 2 ? "bottle" : "can" }}
                />
                <strong>{i < 2 ? t("Bottle", "بوتل") : t("Can", "کین")}</strong>
                <span>{r.id}</span>
              </article>
            ))}
          </div>
        ) : view === "table" || view === "labels" ? (
          <div className="c2-example-row">
            <article>
              <ContainerPicture item={recycling[0]} />
              <strong>{t("One example", "ایک مثال")}</strong>
            </article>
            <span aria-hidden="true">→</span>
            <article>
              <span>{t("Identifier", "شناخت")}: b1</span>
              <span>{t("Width", "چوڑائی")}: 2</span>
              <span>{t("Height", "اونچائی")}: 8</span>
              <strong>{t("Label: Bottle", "لیبل: بوتل")}</strong>
            </article>
          </div>
        ) : view === "test" ? (
          <div className="c2-container-cards">
            {containers.map((r) => (
              <article key={r.id}>
                <ContainerPicture item={r} />
                <small>{t("NEW TEST ITEM", "جانچ کی نئی چیز")}</small>
                <strong>
                  {predict(examples, r.x!, r.y!).label === "bottle"
                    ? t("Bottle", "بوتل")
                    : t("Can", "کین")}
                </strong>
              </article>
            ))}
            <article>
              <strong>
                {evaluate(examples, containers).correct}/{containers.length}
              </strong>
              <span>{t("Correct on these checks", "اس جانچ میں درست")}</span>
            </article>
          </div>
        ) : (
          <div className="c2-example-row">
            <article>
              <ContainerPicture item={containers[0]} />
              <strong>{t("Same new item", "وہی نئی چیز")}</strong>
              <span>2.5 × 7.5</span>
            </article>
            <span aria-hidden="true">→</span>
            <article>
              <small>{t("NEAREST EXAMPLE", "قریب ترین مثال")}</small>
              <strong>{result.nearest}</strong>
              <span>
                {t("Distance", "فاصلہ")}: {result.distance?.toFixed(2)}
              </span>
              <b className="c2-answer-tag">
                {result.label === "bottle"
                  ? t("Bottle", "بوتل")
                  : t("Can", "کین")}
              </b>
            </article>
          </div>
        )}
        <p className="c2-scene-prompt">
          {view === "explore"
            ? t(
                "Only the teaching label changed. The test item stayed the same.",
                "صرف سکھانے کا لیبل بدلا۔ نئی چیز وہی ہے۔",
              )
            : t(
                "An example describes an item. Its label supplies the target answer.",
                "مثال چیز کی تفصیل ہے۔ لیبل مطلوبہ جواب ہے۔",
              )}
        </p>
      </div>
    );
  }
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
