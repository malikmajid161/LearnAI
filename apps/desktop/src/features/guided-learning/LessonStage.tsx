// Renders a modern guided room from calculated chart state and narration time. Owner: Majid.
import { useId } from "react";
import { GuidedCharacter } from "@learnai/stage/classroom";
import { type CalculatedScene } from "./scene-state";
import { guideText, type Language } from "./catalog";
const colours = ["#6640a6", "#008780", "#bf6327", "#216dae", "#ae4769"];

/** Coordinates and chart directions stay fixed when surrounding text becomes RTL. */
export function LessonStage({
  state,
  kind,
  clock,
  title,
  language,
  speaking,
}: {
  state: CalculatedScene;
  kind: string;
  clock: number;
  title: string;
  language: Language;
  speaking: boolean;
}) {
  const clip = useId().replace(/:/g, "");
  const text = (key: string) =>
    guideText(key as Parameters<typeof guideText>[0], language);
  const point = (x: number, y: number) => `${245 + x * 570},${402 - y * 290}`;
  const xLabel =
    kind === "clusters"
      ? "pageCount"
      : kind === "complexity"
        ? "weather"
        : ["accuracy", "matrix"].includes(kind)
          ? "surfaceMarks"
          : "diameter";
  const yLabel =
    kind === "clusters"
      ? "illustrations"
      : kind === "complexity"
        ? "water"
        : ["accuracy", "matrix"].includes(kind)
          ? "softness"
          : "mass";
  const lift = Math.sin(clock / 1100) * 0.5;
  return (
    <svg
      className="guided-stage"
      viewBox="0 0 1000 600"
      role="img"
      aria-label={text("plotLabel")}
    >
      <defs>
        <clipPath id={clip}>
          <rect x="245" y="112" width="570" height="290" />
        </clipPath>
      </defs>
      <rect width="1000" height="600" rx="24" fill="#e7e5f4" />
      <rect x="0" y="480" width="1000" height="120" fill="#d3d9e7" />
      <path
        d="M0 480H1000M0 545H1000M180 480L145 600M500 480V600M820 480L850 600"
        stroke="#b8c2d6"
        strokeWidth="2"
      />
      <rect x="28" y="38" width="108" height="282" rx="20" fill="#b7dce0" />
      <path d="M82 40V318M30 178H134" stroke="#f9fafc" strokeWidth="9" />
      <circle cx="106" cy="84" r="17" fill="#ffe4a0" />
      <rect x="164" y="30" width="742" height="440" rx="24" fill="#42536d" />
      <rect x="174" y="40" width="722" height="420" rx="16" fill="#f9f8fd" />
      <rect x="174" y="40" width="722" height="48" rx="16" fill="#eee7f7" />
      <text
        x="535"
        y="71"
        textAnchor="middle"
        fill="#291b3e"
        fontSize="20"
        fontWeight="700"
      >
        {title}
      </text>
      {[0, 0.25, 0.5, 0.75, 1].map((v) => (
        <g key={v} stroke="#ded8e9" strokeWidth="1">
          <path d={`M${245 + v * 570} 112V402M245 ${402 - v * 290}H815`} />
          <text
            x={245 + v * 570}
            y="424"
            textAnchor="middle"
            stroke="none"
            fill="#655874"
            fontSize="15"
          >
            {v}
          </text>
          <text
            x="228"
            y={407 - v * 290}
            textAnchor="end"
            stroke="none"
            fill="#655874"
            fontSize="15"
          >
            {v}
          </text>
        </g>
      ))}
      <text x="530" y="448" textAnchor="middle" fill="#483557" fontSize="17">
        {text(xLabel)}
      </text>
      <text
        transform="translate(196 260) rotate(-90)"
        textAnchor="middle"
        fill="#483557"
        fontSize="17"
      >
        {text(yLabel)}
      </text>
      <g clipPath={`url(#${clip})`}>
        {state.line && (
          <polyline
            points={state.line.map((p) => point(p.x, p.y)).join(" ")}
            fill="none"
            stroke="#bd6125"
            strokeWidth="4"
          />
        )}
        {state.points.map((p, i) => (
          <g
            key={p.id}
            opacity={Math.min(1, Math.max(0.15, (clock / 140 - i) / 5))}
          >
            <circle
              cx={245 + p.x * 570}
              cy={402 - p.y * 290}
              r={p.test ? 7 : 6}
              fill={p.test ? "#faf8fd" : colours[p.group % colours.length]}
              stroke={colours[p.group % colours.length]}
              strokeWidth={p.test ? 3 : 1}
            />
            {p.prediction !== undefined && p.prediction !== p.group && (
              <path
                d={`M${240 + p.x * 570} ${397 - p.y * 290}l10 10m-10 0l10-10`}
                stroke="#a03848"
                strokeWidth="2"
              />
            )}
          </g>
        ))}
        {state.centres?.map((p, i) => (
          <path
            key={i}
            d={`M${235 + p.x * 570} ${402 - p.y * 290}h20m-10-10v20`}
            stroke={colours[i]}
            strokeWidth="5"
          />
        ))}
        {state.query && (
          <g
            transform={`translate(${245 + state.query.x * 570} ${402 - state.query.y * 290})`}
          >
            <circle r="14" fill="#fff" stroke="#273b55" strokeWidth="3" />
            <circle r="5" fill={colours[state.query.prediction]} />
          </g>
        )}
      </g>
      <GuidedCharacter
        actor={{
          id: "teacher",
          rig: "teacher",
          at: { x: 8, y: 91 + lift },
          move: "reach",
          since: 0,
          hand: { x: 17, y: 61 + Math.sin(clock / 1200) },
        }}
        clock={clock}
        speaking={speaking}
      />
      <GuidedCharacter
        actor={{
          id: "robot",
          rig: "robot",
          at: { x: 95, y: 91 - lift },
          move: "listen",
          since: 0,
        }}
        clock={clock}
        speaking={false}
      />
      <g fill="#291b3e" fontSize="17" textAnchor="middle">
        <text x="80" y="580">
          {text("teacher")}
        </text>
        <text x="950" y="580">
          {text("robot")}
        </text>
      </g>
      <rect x="240" y="494" width="580" height="52" rx="16" fill="#f6f3fb" />
      <g fill="#483557" fontSize="16" textAnchor="middle">
        <text x="530" y="525">
          {text(
            kind === "clusters"
              ? "group"
              : kind === "complexity"
                ? "validationError"
                : "prediction",
          )}
        </text>
      </g>
    </svg>
  );
}
