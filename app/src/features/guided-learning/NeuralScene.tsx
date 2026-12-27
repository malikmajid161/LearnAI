// Draws the Chapter 5 watering network with every number computed by neural.ts. Owner: Majid.
import { forward, wateringNetwork, type Network } from "./neural";
import type { Language } from "./catalog";

const INPUTS = [0.8, 0.5];
const labels = {
  en: { hot: "Heat", dry: "Dryness", out: "Water?", h: "Hidden" },
  ur: { hot: "گرمی", dry: "خشکی", out: "پانی؟", h: "چھپا" },
};
const X = [300, 530, 760],
  Y = [
    [205, 335],
    [170, 370],
    [270],
  ];
const fmt = (value: number) => value.toFixed(2);
const ink = "#18213b",
  muted = "#52617a",
  action = "#1263b7",
  tint = "#e5f0fc",
  warm = "#e8683a";

/** Which parts of the network are shown for each narrated section (0 = first). */
export function neuralStep(part: number) {
  return {
    hidden: part >= 2 ? (part >= 5 ? 2 : 1) : 0,
    output: part >= 6,
    changed: part === 4 || part === 7,
    sums: part >= 3,
  };
}

export function NeuralScene({
  part,
  language,
  clock,
}: {
  part: number;
  language: Language;
  clock: number;
}) {
  const step = neuralStep(part);
  const base: Network = wateringNetwork();
  const net: Network = wateringNetwork();
  if (step.changed) net.layers[1].weights[0][0] = 1.6;
  const before = forward(base, INPUTS),
    pass = forward(net, INPUTS);
  const l = labels[language];
  const reveal = Math.min(1, clock / 1800);
  const hiddenShown = step.hidden;
  const nodes = [
    ...INPUTS.map((v, i) => ({ x: X[0], y: Y[0][i], v, layer: 0, i })),
    ...pass.outputs[1].map((v, i) => ({ x: X[1], y: Y[1][i], v, layer: 1, i })),
    { x: X[2], y: Y[2][0], v: pass.outputs[2][0], layer: 2, i: 0 },
  ];
  const links: { a: number; b: number; w: number; changed: boolean }[] = [];
  net.layers[0].weights.forEach((row, u) =>
    row.forEach((w, i) => links.push({ a: i, b: 2 + u, w, changed: false })),
  );
  net.layers[1].weights[0].forEach((w, u) =>
    links.push({ a: 2 + u, b: 4, w, changed: step.changed && u === 0 }),
  );
  const visibleNode = (n: (typeof nodes)[number]) =>
    n.layer === 0 || (n.layer === 1 && n.i < hiddenShown) || (n.layer === 2 && step.output);
  return (
    <g role="img" aria-label="neural network" opacity={0.35 + 0.65 * reveal}>
      {[l.hot + " / " + l.dry, l.h, l.out].map((text, i) => (
        <text key={text} x={X[i]} y="122" textAnchor="middle" fill={muted} fontSize="16" fontWeight="600">
          {text}
        </text>
      ))}
      {links.map((k, idx) => {
        const a = nodes[k.a],
          b = nodes[k.b];
        if (!visibleNode(a) || !visibleNode(b)) return null;
        return (
          <g key={idx}>
            <line
              x1={a.x + 34} y1={a.y} x2={b.x - 34} y2={b.y}
              stroke={k.changed ? warm : action}
              strokeOpacity={Math.min(1, 0.25 + Math.abs(k.w) * 0.6)}
              strokeWidth={1 + Math.abs(k.w) * 3}
              strokeDasharray={k.w < 0 ? "7 5" : undefined}
            />
            <text
              x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 6}
              textAnchor="middle" fontSize="14" fontWeight="700"
              fill={k.changed ? warm : ink} stroke="#fff" strokeWidth="4" paintOrder="stroke"
            >
              {fmt(k.w)}
            </text>
          </g>
        );
      })}
      {nodes.filter(visibleNode).map((n, idx) => (
        <g key={idx}>
          <circle cx={n.x} cy={n.y} r="34" fill={n.layer === 0 ? tint : "#fff"} stroke={action} strokeWidth="2.5" />
          <text x={n.x} y={n.y + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={ink}>
            {fmt(n.v)}
          </text>
          {n.layer === 0 && (
            <text x={n.x} y={n.y - 46} textAnchor="middle" fontSize="15" fill={muted}>
              {n.i === 0 ? l.hot : l.dry}
            </text>
          )}
        </g>
      ))}
      {step.sums && hiddenShown >= 1 && (
        <text x={X[1]} y="430" textAnchor="middle" fontSize="15" fill={ink}>
          {language === "ur"
            ? `کل = ${fmt(pass.sums[0][0])} ← ${fmt(pass.outputs[1][0])}`
            : `total ${fmt(pass.sums[0][0])} → squeezed ${fmt(pass.outputs[1][0])}`}
        </text>
      )}
      {step.changed && (
        <text x={X[2]} y="430" textAnchor="middle" fontSize="15" fontWeight="700" fill={warm}>
          {fmt(before.outputs[2][0])} → {fmt(pass.outputs[2][0])}
        </text>
      )}
    </g>
  );
}
