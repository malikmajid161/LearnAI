// Animates concrete ball and book demonstrations from computed scene state. Owner: Majid.
import { LearningObject, GuidedCharacter } from "@learnai/stage/classroom";
import { guideText, type Language } from "./catalog";
import type { CalculatedScene, PlotPoint } from "./scene-state";
export type SceneProps = {
  state: CalculatedScene;
  clock: number;
  language: Language;
  part: number;
  experiment: boolean;
};
export const sceneColours = [
  "#6945a0",
  "#16857e",
  "#b76c30",
  "#357eac",
  "#a64e7b",
];
export const ease = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};
export const phaseAt = (clock: number, delay = 0, length = 2500) =>
  ease((clock - delay) / length);

/** A visible carrier accompanies an object rather than leaving it to float by itself. */
export function ObjectCarrier({
  x,
  y,
  clock,
}: {
  x: number;
  y: number;
  clock: number;
}) {
  return (
    <g transform={`translate(${x - 16} ${y + 58}) scale(.28)`}>
      <GuidedCharacter
        actor={{
          id: "demonstrator",
          rig: "robot",
          at: { x: 0, y: 0 },
          move: "carry",
          since: 0,
          hand: { x: 8, y: -16 },
        }}
        clock={clock}
        speaking={false}
      />
    </g>
  );
}

/** Separate trays keep membership visible; no point coordinates stand in for the objects. */
export function BallScene({
  state,
  clock,
  language,
  part,
  experiment,
  split = false,
}: SceneProps & { split?: boolean }) {
  const t = (key: Parameters<typeof guideText>[0]) => guideText(key, language);
  const known = state.points.filter((item) => !item.test),
    reserved = state.points.filter((item) => item.test);
  const index = Math.min(
    Math.max(0, reserved.length - 1),
    Math.floor(clock / 4000),
  );
  const inspected = split
    ? reserved[index]
    : known[Math.min(known.length - 1, Math.floor(clock / 4000))];
  const query = state.query;
  const progress = phaseAt(clock, 3500, 3500);
  const result = split ? inspected?.prediction : query?.prediction;
  const reveal = experiment || part >= 2;
  const tray = (rows: PlotPoint[], x: number, label: string) => (
    <g>
      <rect
        x={x}
        y="116"
        width="310"
        height="216"
        rx="16"
        fill="#e7e1f0"
        stroke="#c7badb"
        strokeWidth="2"
      />
      <text
        x={x + 155}
        y="143"
        textAnchor="middle"
        fontSize="18"
        fontWeight="700"
      >
        {label} · {rows.length}
      </text>
      {rows.map((row, i) => (
        <g key={row.id} opacity={row.id === inspected?.id ? 1 : 0.85}>
          <rect
            x={x + 12 + (i % 6) * 48}
            y={158 + Math.floor(i / 6) * 40}
            width="44"
            height="37"
            rx="8"
            fill={row.id === inspected?.id ? "#c0ded8" : "#f8f6fc"}
            stroke={row.id === inspected?.id ? "#16857e" : "none"}
          />
          <LearningObject
            kind="ball"
            x={x + 14 + (i % 6) * 48}
            y={158 + Math.floor(i / 6) * 40}
            size={30}
            value={row.x}
          />
          <text
            x={x + 36 + (i % 6) * 48}
            y={191 + Math.floor(i / 6) * 40}
            fontSize="9"
            textAnchor="middle"
          >
            {Number(row.id.split("-").at(-1)) + 1}
            {(!row.test || reveal) && (
              <> · {t(row.group ? "shortClass1" : "shortClass0")}</>
            )}
          </text>
        </g>
      ))}
    </g>
  );
  return (
    <g fill="#302544" data-scene={split ? "separate-trays" : "ball-sorting"}>
      {tray(known, 196, t(split ? "training" : "knownExamples"))}
      {split ? (
        tray(reserved, 534, t("testing"))
      ) : (
        <g>
          <rect
            x="534"
            y="116"
            width="310"
            height="216"
            rx="16"
            fill="#edf2ee"
            stroke="#b4cec4"
          />
          <text
            x="689"
            y="143"
            textAnchor="middle"
            fontSize="18"
            fontWeight="700"
          >
            {t("newBall")}
          </text>
          <LearningObject
            kind="ball"
            x={646}
            y={158}
            size={82}
            value={query?.x}
          />
          <text x="689" y="270" textAnchor="middle" fontSize="16">
            {t("measuredWidth")}: {query?.x.toFixed(2)}
          </text>
          <text x="689" y="300" textAnchor="middle" fontSize="16">
            {t("measuredMass")}: {query?.y.toFixed(2)}
          </text>
        </g>
      )}
      {split ? (
        <g>
          <path d="M214 354H830" stroke="#c6bdce" strokeWidth="3" />
          <LearningObject
            kind="ball"
            x={228 + progress * 245}
            y={360}
            size={52}
            value={inspected?.x}
          />
          <text x="586" y="372" fontSize="16">
            {t("referenceAnswer")}:{" "}
            {reveal && inspected
              ? t(inspected.group ? "class1" : "class0")
              : "—"}
          </text>
          <text x="586" y="404" fontSize="16">
            {t("modelDecision")}:{" "}
            {reveal && result !== undefined
              ? t(result ? "class1" : "class0")
              : "—"}
          </text>
          <text x="520" y="448" textAnchor="middle" fontSize="16">
            {t("separateTest")}
          </text>
        </g>
      ) : (
        <g>
          {[0, 1].map((group) => (
            <g key={group}>
              <rect
                x={250 + group * 310}
                y="356"
                width="250"
                height="72"
                rx="16"
                fill={group ? "#dcece7" : "#e6ddf2"}
                stroke={sceneColours[group]}
                strokeWidth="2"
              />
              <text
                x={375 + group * 310}
                y="405"
                textAnchor="middle"
                fontSize="18"
              >
                {t(group ? "class1" : "class0")}
              </text>
            </g>
          ))}
          {reveal && result !== undefined && (
            <>
              <ObjectCarrier
                x={660 + (result ? 650 - 660 : 340 - 660) * progress}
                y={240 + 98 * progress}
                clock={clock}
              />
              <LearningObject
                kind="ball"
                x={660 + (result ? 650 - 660 : 340 - 660) * progress}
                y={240 + 98 * progress}
                size={48}
                value={query?.x}
              />
            </>
          )}
          <text x="520" y="455" textAnchor="middle" fontSize="16">
            {inspected
              ? `${t("record")} ${Number(inspected.id.split("-").at(-1)) + 1} · ${t("measuredWidth")}: ${inspected.x.toFixed(2)} · ${t("measuredMass")}: ${inspected.y.toFixed(2)}`
              : t("predictionNotColour")}
          </text>
        </g>
      )}
    </g>
  );
}

/** Shelf destinations follow real cluster membership; cover colour supplies no answer. */
export function BookScene({
  state,
  clock,
  language,
  part,
  experiment,
}: SceneProps) {
  const t = (key: Parameters<typeof guideText>[0]) => guideText(key, language);
  const count = state.centres?.length ?? 0,
    width = (664 - (count - 1) * 12) / Math.max(1, count);
  const progress = part < 2 && !experiment ? 0 : phaseAt(clock, 500, 3000);
  const inspected =
    state.points[Math.floor(clock / 4500) % Math.max(1, state.points.length)];
  return (
    <g fill="#302544" data-scene="book-shelves">
      {Array.from({ length: count }, (_, group) => {
        const members = state.points.filter((point) => point.group === group);
        return (
          <g key={group}>
            <rect
              x={190 + group * (width + 12)}
              y="114"
              width={width}
              height="280"
              rx="12"
              fill="#eee8f4"
              stroke={sceneColours[group]}
              strokeWidth="2"
            />
            <text
              x={190 + group * (width + 12) + width / 2}
              y="140"
              textAnchor="middle"
              fontSize="16"
            >
              {t("groupShelf")} {group + 1} · {members.length}
            </text>
            {[210, 270, 330, 390].map((y) => (
              <path
                key={y}
                d={`M${198 + group * (width + 12)} ${y}h${width - 16}`}
                stroke="#b9a6c8"
                strokeWidth="5"
              />
            ))}
          </g>
        );
      })}
      {state.points.map((book, i) => {
        const members = state.points.filter(
            (point) => point.group === book.group,
          ),
          slot = members.findIndex((point) => point.id === book.id);
        const columns = Math.max(2, Math.floor((width - 16) / 38));
        const x = 190 + book.group * (width + 12) + 12 + (slot % columns) * 38,
          y = 158 + Math.floor(slot / columns) * 60;
        const sourceX = 210 + (i % 8) * 78,
          sourceY = 160 + Math.floor(i / 8) * 70;
        return (
          <g
            key={book.id}
            transform={`translate(${sourceX + (x - sourceX) * progress} ${sourceY + (y - sourceY) * progress})`}
          >
            {book.id === inspected?.id && (
              <rect
                x="-2"
                y="-2"
                width="38"
                height="54"
                rx="6"
                fill="#d5e6e0"
                stroke="#418778"
              />
            )}
            <LearningObject
              kind="book"
              size={34}
              value={book.x}
              secondary={book.y}
            />
            <text x="17" y="48" textAnchor="middle" fontSize="11">
              {i + 1}
            </text>
          </g>
        );
      })}
      <text x="520" y="429" textAnchor="middle" fontSize="16">
        {t("noSubjectNames")}
      </text>
      <text x="520" y="457" textAnchor="middle" fontSize="15">
        {inspected
          ? `${t("record")} ${state.points.indexOf(inspected) + 1} · ${t("bookPages")}: ${inspected.x.toFixed(2)} · ${t("bookPictures")}: ${inspected.y.toFixed(2)}`
          : t("bookPages")}
      </text>
    </g>
  );
}
