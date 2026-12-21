import type { GraphFeature } from "../dataset-builder/encoding";
import { useState } from "react";
import type { ModelGraph } from "../../../../packages/widgets/dataset-builder/src/model-graph";
import "./model-diagram.css";

const ink = (i: number) =>
  ["#1464cc", "#bc4313", "#098061", "#8041bb", "#b22166"][i] ??
  `hsl(${(i * 137) % 360} 70% 37%)`;
const fmt = (n: number) => String(Number(n.toPrecision(4)));

export function ModelDiagram({
  graph: g,
  labels,
  ur,
  features,
}: {
  features?: GraphFeature[];
  graph: ModelGraph;
  labels: string[];
  ur: boolean;
}) {
  const t = (en: string, u: string) => (ur ? u : en);
  const name = (i: number) => features?.[i]?.name || "F" + (i + 1);
  const original = (i: number, x: number) =>
    (features?.[i]?.minimum ?? 0) + x * (features?.[i]?.scale ?? 1);
  const [tree, select] = useState(0);
  const [path, go] = useState([0]);
  const [step, move] = useState(25);
  const [focus, highlight] = useState(-1);
  const legend = (ids: number[]) => (
    <div className="md-key">
      {ids.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={focus === c}
          style={{ color: ink(c) }}
          onClick={() => highlight(focus === c ? -1 : c)}
        >
          ● {labels[c]}
        </button>
      ))}
    </div>
  );

  if ("trees" in g) {
    const rows = g.trees[tree],
      current = path[path.length - 1];
    const node = (id: number) => {
      const [f, cut, , , c] = rows[id];
      return (
        <>
          <small>
            {f < 0 ? t("Leaf", "نتیجہ") : t("Split", "تقسیم")} · #{id + 1}
          </small>
          <strong dir="ltr">
            {f < 0 ? labels[c] : `${name(f)} ≤ ${fmt(original(f, cut))}`}
          </strong>
          {f >= 0 && (
            <span style={{ color: ink(c) }}>
              {t("Leading class", "نمایاں قسم")} · {labels[c]}
            </span>
          )}
        </>
      );
    };
    return (
      <section className="md-plot">
        <h3>
          {g.kind === "decision_tree"
            ? t("Decision tree", "فیصلے کا درخت")
            : t("Random forest", "رینڈم فاریسٹ")}
        </h3>
        {g.trees.length > 1 && (
          <label>
            {t(
              "Each tree contributes to the average class scores. Explore one tree.",
              "ہر درخت کے اسکور کا اوسط لیا جاتا ہے۔ ایک درخت چنیں۔",
            )}
            <select
              value={tree}
              onChange={(e) => {
                select(+e.target.value);
                go([0]);
              }}
            >
              {g.trees.map((r, i) => (
                <option key={i} value={i}>
                  {t("Tree", "درخت")} {i + 1} / {g.trees.length} · {r.length}{" "}
                  {t("nodes", "گرہیں")}
                </option>
              ))}
            </select>
          </label>
        )}
        <p>
          {t(
            "Follow Yes or No to see the next rule. Values are rounded.",
            "اگلا اصول دیکھنے کے لیے ہاں یا نہیں منتخب کریں۔ اعداد تقریباً دکھائے گئے ہیں۔",
          )}
        </p>
        {path.length > 1 && (
          <button type="button" onClick={() => go(path.slice(0, -1))}>
            {t("Back one level", "ایک قدم پیچھے")}
          </button>
        )}
        <div className="md-root">{node(current)}</div>
        {rows[current][0] >= 0 && (
          <div dir="ltr">
            <svg viewBox="0 0 400 36" aria-hidden="true">
              <path
                d="M200 0V16H100V36M200 16H300V36"
                fill="none"
                stroke="#6284a7"
                strokeWidth="2"
              />
            </svg>
            <div className="md-fork">
              {rows[current].slice(2, 4).map((id, i) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => go([...path, id])}
                >
                  <b>{i ? t("No", "نہیں") : t("Yes", "ہاں")}</b>
                  {node(id)}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }
  if ("near" in g) {
    const max = Math.max(...g.near.map((n) => n[0])) || 1;
    return (
      <section className="md-plot">
        <h3>
          {t("Nearest neighbours", "قریب ترین پڑوسی")} · k = {g.near.length}
        </h3>
        <p>
          {t(
            "Distances from the first test example. Shorter bars mean closer matches. Each neighbour gets one vote.",
            "پہلی ٹیسٹ مثال سے فاصلہ۔ چھوٹی پٹی زیادہ قربت دکھاتی ہے۔ ہر پڑوسی کا ایک ووٹ ہے۔",
          )}
        </p>
        <div className="md-dist">
          {g.near.map(([d, c], i) => (
            <div key={i}>
              <span>
                #{i + 1} {labels[c]}
              </span>
              <div>
                <i
                  style={{ width: (d / max) * 100 + "%", background: ink(c) }}
                />
              </div>
              <b>{fmt(d)}</b>
            </div>
          ))}
        </div>
        {legendVotes(g.near, labels)}
      </section>
    );
  }
  const nb = "stats" in g;
  const lo = nb ? Math.min(...g.stats.map(([, m, s]) => m - 3 * s)) : 0;
  const hi = nb ? Math.max(...g.stats.map(([, m, s]) => m + 3 * s)) : 1;
  const curves = nb
    ? g.stats.map(([c, m, s]) => ({
        c,
        xy: Array.from({ length: 101 }, (_, i) => {
          const z = (i - 50) * 0.06;
          return [(m + z * s - lo) / (hi - lo || 1), Math.exp(-0.5 * z * z)];
        }),
      }))
    : labels.map((_, c) => ({
        c,
        xy: g.scores.map((row, i) => [i / 50, row[c]]),
      }));
  const title = nb
    ? t("Gaussian Naive Bayes", "گاوسی نیو بیز")
    : g.kind === "svm"
      ? g.rbf
        ? "SVM · RBF"
        : t("Linear SVM", "لینیئر SVM")
      : t("Logistic regression", "لاجسٹک ریگریشن");
  return (
    <section className="md-plot">
      <h3>{title}</h3>
      <p>
        {nb
          ? t(
              `${name(g.feature)} has the widest gap between class means. Each peak marks a mean. Wider curves show more spread. Peaks are scaled to 1.`,
              `${name(g.feature)} میں اوسط کا سب سے بڑا فرق ہے۔ چوٹی اوسط اور چوڑائی پھیلاؤ دکھاتی ہے۔ ہر چوٹی کی اونچائی 1 ہے۔`,
            )
          : t(
              "Move between two training examples. Each curve shows the model’s score for one class. The highest score wins.",
              "دو تربیتی مثالوں کے درمیان سلائیڈر چلائیں۔ ہر لکیر ایک قسم کا اسکور ہے۔ سب سے بڑا اسکور فیصلہ کرتا ہے۔",
            )}
      </p>
      {legend(curves.map((v) => v.c))}
      <svg direction="ltr" viewBox="0 0 400 208" role="img" aria-label={title}>
        {[0, 0.25, 0.5, 0.75, 1].map((y) => (
          <g key={y}>
            <path d={`M42 ${174 - y * 158}H382`} stroke="#cad9ea" />
            <text x="35" y={178 - y * 158} textAnchor="end">
              {nb ? y : y * 100 + "%"}
            </text>
          </g>
        ))}
        {curves.map(({ c, xy }) => (
          <polyline
            key={c}
            points={xy
              .map(([x, y]) => [42 + 340 * x, 174 - y * 158].join(","))
              .join(" ")}
            fill="none"
            stroke={ink(c)}
            strokeWidth="2.8"
            opacity={focus < 0 || focus === c ? 1 : 0.13}
          />
        ))}
        {!nb && (
          <path
            d={`M${42 + (340 * step) / 50} 12v162`}
            stroke="#133458"
            strokeDasharray="4 3"
          />
        )}
        <text x="42" y="196">
          {nb ? fmt(original(g.feature, lo)) : "A"}
        </text>
        <text x="382" y="196" textAnchor="end">
          {nb ? fmt(original(g.feature, hi)) : "B"}
        </text>
      </svg>
      {nb ? (
        g.stats.map(([c, m, s]) => (
          <div key={c} style={{ color: ink(c) }}>
            {labels[c]} · μ {fmt(original(g.feature, m))} · σ{" "}
            {fmt(s * (features?.[g.feature]?.scale ?? 1))}
          </div>
        ))
      ) : (
        <div dir="ltr">
          <input
            aria-label={t("Position between examples", "مثالوں کے درمیان مقام")}
            type="range"
            min={0}
            max={50}
            value={step}
            onChange={(e) => move(+e.target.value)}
          />
          <div>
            A · {labels[g.ends[0]]} → B · {labels[g.ends[1]]} ({step * 2}%)
          </div>
          <strong>
            {t("Prediction", "پیش گوئی")} ·{" "}
            {labels[g.scores[step].indexOf(Math.max(...g.scores[step]))]}
          </strong>
          <div className="md-key">
            {g.scores[step].map((v, c) => (
              <span key={c} style={{ color: ink(c) }}>
                {labels[c]} {(v * 100).toFixed(1)}%
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function legendVotes(near: [number, number][], labels: string[]) {
  return (
    <div className="md-key">
      {labels.map((label, c) => (
        <strong key={c} style={{ color: ink(c) }}>
          {label} · {near.filter((n) => n[1] === c).length}/{near.length}
        </strong>
      ))}
    </div>
  );
}
