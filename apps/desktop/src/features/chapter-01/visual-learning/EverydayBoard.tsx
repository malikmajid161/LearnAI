import digitModel from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/digit-model.json";
import { books } from "./everyday-data";
import type { LabState } from "./lab";
import { text as t, type Runtime } from "../../../runtime";
export function EverydayBoard({ lab }: { lab: LabState }) {
  return (
    <g
      className="board-content"
      fill="#f6efd8"
      fontFamily="system-ui, sans-serif"
    >
      <text x="270" y="101" fontSize="19" fontWeight="650">
        {t("demo.scene." + lab.scene)}
      </text>
      <path d="M270 117H755" stroke="#76a29a" opacity=".5" />
      {lab.scene === 6 && (
        <>
          <rect
            x="300"
            y="135"
            width="144"
            height="137"
            rx="9"
            fill="#fbf4dd"
          />
          {digitModel.samples[lab.digitIndex].pixels.map((pixel, i) => (
            <rect
              key={i}
              x={320 + (i % 8) * 13}
              y={146 + Math.floor(i / 8) * 13}
              width="13"
              height="13"
              fill={`rgb(${245 - pixel * 13},${241 - pixel * 13},${222 - pixel * 12})`}
            />
          ))}
          <text
            x="372"
            y="265"
            textAnchor="middle"
            fontSize="10"
            fill="#738777"
          >
            {t("demo.handwritten")}
          </text>
          <path
            d="M470 203H512M503 195L512 203L503 211"
            fill="none"
            stroke="#d8bb74"
            strokeWidth="3"
          />
          <rect
            x="540"
            y="145"
            width="179"
            height="122"
            rx="12"
            fill="#3c6660"
          />
          <text x="630" y="171" textAnchor="middle" fontSize="12">
            {t("demo.roboreads")}
          </text>
          <text
            x="630"
            y="229"
            textAnchor="middle"
            fontSize="51"
            fill="#f1d48c"
          >
            {lab.digitAnswer ?? "?"}
          </text>
          <text x="630" y="251" textAnchor="middle" fontSize="11">
            {t("demo.writtenlabel") +
              " " +
              digitModel.samples[lab.digitIndex].truth}
          </text>
          <text x="755" y="294" textAnchor="end" fontSize="10" fill="#b8d1c2">
            {digitModel.training_count + " " + t("demo.trainingnumbers")}
          </text>
        </>
      )}
      {lab.scene === 7 && (
        <>
          <rect
            x="285"
            y="139"
            width="269"
            height="145"
            rx="14"
            fill="#e5e7da"
          />
          <rect x="298" y="156" width="243" height="41" rx="7" fill="#fff9e8" />
          <text x="310" y="181" fill="#365b5c" fontSize="16">
            {lab.textContext.length > 24
              ? lab.textContext.slice(-24)
              : lab.textContext}
          </text>
          {lab.suggestions.slice(0, 3).map((s, i) => (
            <g key={s.word} transform={`translate(${302 + i * 78} 211)`}>
              <rect width="71" height="26" rx="8" fill="#b9d8c1" />
              <text
                x="35"
                y="17"
                textAnchor="middle"
                fontSize="11"
                fill="#3c6562"
              >
                {s.word}
              </text>
            </g>
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <rect
              key={i}
              x={301 + i * 23}
              y="250"
              width="18"
              height="13"
              rx="3"
              fill="#c4cfc3"
            />
          ))}
          <text x="580" y="161" fontSize="12" fill="#b8d1c2">
            {t("demo.suggestion")}
          </text>
          <text x="580" y="199" fontSize="28" fill="#efd18c">
            {lab.suggestions[0]?.word ?? "?"}
          </text>
          <text x="580" y="229" fontSize="11">
            {lab.suggestions.length
              ? t("demo.fromexamples")
              : t("demo.nopattern")}
          </text>
          <text x="580" y="254" fontSize="11" fill="#b8d1c2">
            {t("demo.notprivate")}
          </text>
        </>
      )}
      {lab.scene === 8 && (
        <>
          <text
            x="370"
            y="142"
            textAnchor="middle"
            fontSize="12"
            fill="#b8d1c2"
          >
            {t("demo.liked")}
          </text>
          {lab.likedBooks.slice(0, 2).map((id, i) => (
            <g key={id} transform={`translate(${294 + i * 94} 155)`}>
              <rect
                width="79"
                height="98"
                rx="5"
                fill={id === "stars" || id === "moon" ? "#cfb77b" : "#89ada2"}
              />
              <path d="M9 0V98" stroke="#5e7e70" opacity=".5" />
              <text
                x="43"
                y="47"
                textAnchor="middle"
                fontSize="10"
                fill="#345857"
              >
                {t(books.find((b) => b.id === id)?.title ?? "demo.book.rocket")}
              </text>
              <circle
                cx="42"
                cy="70"
                r="10"
                fill="none"
                stroke="#fff7d6"
                strokeWidth="2"
              />
            </g>
          ))}
          <path
            d="M493 203H535M526 195L535 203L526 211"
            fill="none"
            stroke="#d8bb74"
            strokeWidth="3"
          />
          <rect
            x="561"
            y="148"
            width="174"
            height="120"
            rx="12"
            fill="#426e65"
          />
          <text x="648" y="174" textAnchor="middle" fontSize="12">
            {t("demo.recommendation")}
          </text>
          <text
            x="648"
            y="214"
            textAnchor="middle"
            fontSize="19"
            fill="#f0d28c"
          >
            {lab.recommendations[0]
              ? t(books.find((b) => b.id === lab.recommendations[0].id)!.title)
              : "?"}
          </text>
          <text x="648" y="244" textAnchor="middle" fontSize="10">
            {t("demo.fromlikes")}
          </text>
        </>
      )}
    </g>
  );
}
export function EverydayControls({
  runtime,
  lab,
}: {
  runtime: Runtime;
  lab: LabState;
}) {
  return (
    <section className="everyday-controls">
      <h3>{t("demo.tryit")}</h3>
      <p role="status" className="demo-result">
        {lab.scene === 6
          ? t("demo.roboreads") + ": " + (lab.digitAnswer ?? "?")
          : lab.scene === 7
            ? t("demo.suggestion") + ": " + (lab.suggestions[0]?.word ?? "?")
            : t("demo.recommendation") +
              ": " +
              (lab.recommendations[0]
                ? t(
                    books.find((b) => b.id === lab.recommendations[0].id)!
                      .title,
                  )
                : "?")}
      </p>
      {lab.scene === 6 ? (
        <>
          <p>{t("demo.trydigits")}</p>
          <div>
            {digitModel.samples.map((_, i) => (
              <button
                type="button"
                key={i}
                data-digit-sample={i}
                aria-pressed={lab.digitIndex === i}
                onClick={() =>
                  runtime.player.performAction("lab", "digit", { index: i })
                }
              >
                {t("demo.handwriting") + " " + (i + 1)}
              </button>
            ))}
          </div>
        </>
      ) : lab.scene === 7 ? (
        <>
          <p>{t("demo.trywords")}</p>
          <label>
            {t("demo.message")}
            <input
              aria-label={t("demo.message")}
              value={lab.textContext}
              maxLength={80}
              onChange={(e) =>
                runtime.player.performAction("lab", "suggest", {
                  context: e.target.value,
                })
              }
            />
          </label>
          <div>
            {["Please bring the", "Pack your", "Tell a"].map((context) => (
              <button
                type="button"
                key={context}
                onClick={() =>
                  runtime.player.performAction("lab", "suggest", { context })
                }
              >
                {context}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p>{t("demo.trybooks")}</p>
          <div>
            <button
              type="button"
              onClick={() =>
                runtime.player.performAction("lab", "recommend", {
                  liked: ["stars", "moon"],
                })
              }
            >
              {t("demo.spacebooks")}
            </button>
            <button
              type="button"
              onClick={() =>
                runtime.player.performAction("lab", "recommend", {
                  liked: ["football", "cricket"],
                })
              }
            >
              {t("demo.sportbooks")}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
