// Live evidence implementation. Owner: Majid.
import { predict, type RecognizerState } from "@learnai/widgets-sim/recognizer";
import { text } from "../../../app/src/runtime";

/** A read-only derived view. It never records tests or completes a challenge. */
export function LiveEvidence({
  model,
  lang,
}: {
  model: RecognizerState;
  lang: "en" | "ur";
}) {
  const t = (id: string) => text("live." + id, lang);
  const prediction = predict(model.examples, model.query);
  const nearest = model.examples.find(
    (example) => example.id === prediction.nearestId,
  );
  const x = (n: number) => 45 + n * 200;
  const y = (n: number) => 230 - n * 200;
  const label = (value: string) =>
    text(value === "unknown" ? "lab.unknown" : "lab.known." + value, lang);
  return (
    <details className="live-evidence">
      <summary>{t("title")}</summary>
      <p>{t("intro")}</p>
      <svg viewBox="0 0 300 280" role="img" aria-label={t("chart")}>
        <rect
          x="45"
          y="30"
          width="200"
          height="200"
          fill="#faf7ff"
          stroke="#c6b7d6"
        />
        {[0, 0.5, 1].map((value) => (
          <g key={value}>
            <text x={x(value)} y="250" textAnchor="middle" fontSize="11">
              {value}
            </text>
            <text x="33" y={y(value) + 4} textAnchor="end" fontSize="11">
              {value}
            </text>
          </g>
        ))}
        <text x="145" y="272" textAnchor="middle" fontSize="12">
          {t("shape")}
        </text>
        <text
          transform="translate(13 135) rotate(-90)"
          textAnchor="middle"
          fontSize="12"
        >
          {t("connector")}
        </text>
        <circle
          cx={x(model.query[0])}
          cy={y(model.query[1])}
          r="52"
          fill="#b39acc12"
          stroke="#9b83b4"
          strokeDasharray="4 4"
        />
        {nearest && (
          <line
            x1={x(model.query[0])}
            y1={y(model.query[1])}
            x2={x(nearest.features[0])}
            y2={y(nearest.features[1])}
            stroke="#a66b31"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
        )}
        {model.examples.map((example) => (
          <g key={example.id}>
            <circle
              cx={x(example.features[0])}
              cy={y(example.features[1])}
              r={example.id === nearest?.id ? 8 : 6}
              fill={example.label === "usb" ? "#643b94" : "#247e78"}
              stroke="#fff"
              strokeWidth="2"
            />
            <title>
              {label(example.label)}: {example.features.join(", ")}
            </title>
          </g>
        ))}
        <path
          d={`M${x(model.query[0]) - 6} ${y(model.query[1]) - 6}l12 12m0-12l-12 12`}
          stroke="#b35b16"
          strokeWidth="3"
        />
      </svg>
      <div className="live-legend">
        <span className="usb-key">{label("usb")}</span>
        <span className="mouse-key">{label("mouse")}</span>
        <span>{t("query")}</span>
      </div>
      <p className="live-prediction" role="status">
        {t("prediction")}: <strong>{label(prediction.label)}</strong>
      </p>
      <dl>
        <div>
          <dt>{t("examples")}</dt>
          <dd>{model.examples.length}</dd>
        </div>
        <div>
          <dt>{t("distance")}</dt>
          <dd>
            {prediction.distance === null
              ? "—"
              : prediction.distance.toFixed(3)}
          </dd>
        </div>
      </dl>
      <p>{prediction.label === "unknown" ? t("unknown") : t("nearest")}</p>
      <small>{t("limit")}</small>
    </details>
  );
}
