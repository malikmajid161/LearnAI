import type { Actor, WorldState } from "@learnai/stage/world";
import { DemoFace, demoFaces } from "./DemoFace";

export const LAB_STATIONS = [21, 50, 79] as const;
const LAB_FLOOR_Y = 87;
export const FACE_CARD = { x: 30, y: 59 };
export const FACE_TRAY = { x: 60, y: 59 };
export const SCHOOL_CARD = { id: "school-card", asset: "issued-school-id" };
export const SCHOOL_SCANNER = { x: 59, y: 58 };

export function labCast(station: number) {
  const x = LAB_STATIONS[station % LAB_STATIONS.length];
  return [
    { id: "teacher", rig: "teacher", at: { x: x - 9, y: LAB_FLOOR_Y - 7 } },
    { id: "student", rig: "student", at: { x: x + 9, y: LAB_FLOOR_Y } },
  ];
}

function LabActor({
  actor,
  clock,
  speaking,
  reducedMotion,
  label,
}: {
  actor: Actor;
  clock: number;
  speaking: boolean;
  reducedMotion: boolean;
  label: string;
}) {
  const teacher = actor.id === "teacher";
  const elapsed = reducedMotion ? 0 : clock - actor.since;
  const gait = actor.tween ? Math.sin((elapsed * Math.PI) / 170) * 5 : 0;
  const gesture = speaking ? Math.sin(elapsed / 145) * 7 : 0;
  const gaze = actor.tween ? 0 : teacher ? 2 : -2;
  const size = teacher ? 1.34 : 1.18;
  const handX = actor.hand ? ((actor.hand.x - actor.at.x) * 7.2) / size : 28;
  const handY = actor.hand
    ? ((actor.hand.y - actor.at.y) * 3.6) / size
    : -32 - gesture;
  const blinking =
    !reducedMotion && (clock + (teacher ? 600 : 0)) % 3600 > 3500;
  return (
    <g transform={`translate(${actor.at.x * 7.2} ${actor.at.y * 3.6})`}>
      <ellipse rx="35" ry="10" cy="4" fill="#173454" opacity=".18" />
      <g transform={`translate(0 ${-Math.abs(gait) / 2}) scale(${size})`}>
        {speaking && (
          <ellipse
            cy="-4"
            rx="30"
            ry="12"
            fill="none"
            stroke="#007e76"
            strokeWidth="3"
          />
        )}
        <path
          d={`M-10 -23l-2 ${20 + gait}h-7 M10 -23l2 ${20 - gait}h7`}
          stroke="#24445b"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M-18 -46l-7 16 M18 -46Q${handX + 7} -41 ${handX} ${handY}`}
          stroke={teacher ? "#205caa" : "#007e76"}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <circle
          cx="-25"
          cy="-30"
          r="5.5"
          fill={teacher ? "#bf7950" : "#e9ad7d"}
        />
        <circle
          cx={handX}
          cy={handY}
          r="5.5"
          fill={teacher ? "#bf7950" : "#e9ad7d"}
        />
        <rect
          x="-21"
          y="-54"
          width="42"
          height="34"
          rx="12"
          fill={teacher ? "#276ac8" : "#007e76"}
        />
        {teacher ? (
          <g>
            <path d="M-9 -53 0 -43l9-10" fill="#e8f3ff" />
            <path
              d="M0-43v19m8-18h9v7H8z"
              fill="none"
              stroke="#cce5ff"
              strokeWidth="1.5"
            />
          </g>
        ) : (
          <g>
            <path
              d="M-19-49q6 7 5 23m33-23q-6 7-5 23"
              fill="none"
              stroke="#154d58"
              strokeWidth="4"
            />
            <rect x="-9" y="-42" width="18" height="12" rx="3" fill="#a6eee3" />
          </g>
        )}
        <path
          d="M-16-51q-4 11-1 27m34-27q4 11 1 27"
          fill="none"
          stroke={teacher ? "#97bff1" : "#83dfcf"}
          strokeWidth="2"
        />
        <rect
          x="-20"
          y="-89"
          width="40"
          height="41"
          rx="17"
          fill={teacher ? "#bf7950" : "#e9ad7d"}
        />
        <path
          d={
            teacher
              ? "M-20-70v-9q3-18 22-16 19 1 18 20v5l-7-7q-9 7-28 3z"
              : "M-20-72v-7q4-17 19-14l17-4-4 7q9 5 7 18l-8-7q-13 9-31 7z"
          }
          fill={teacher ? "#303249" : "#422c2c"}
        />
        <path
          d={`M${-9 + gaze}-67h1m16 0h1`}
          stroke="#202435"
          strokeWidth={blinking ? 1 : 3.5}
          strokeLinecap="round"
        />
        <path
          d="M-10-58q-3 1-5 0m25 0q3 1 5 0"
          fill="none"
          stroke="#d78469"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {teacher && (
          <path
            d="M-15-68h11v8h-11zm19 0h11v8H4zm-8 2h8"
            fill="none"
            stroke="#24364a"
            strokeWidth="1.4"
          />
        )}
        <ellipse
          cy="-55"
          rx={speaking ? 4 : 3}
          ry={speaking ? 1.8 + Math.abs(gesture) / 2 : 1}
          fill="#6e382d"
        />
      </g>
      <rect
        x="-48"
        y="13"
        width="96"
        height="28"
        rx="14"
        fill={speaking ? "#006f68" : "#193c53"}
        stroke="#fff"
        strokeWidth="2"
      />
      <text
        y="32"
        textAnchor="middle"
        fill="#fff"
        fontSize="17"
        fontWeight="700"
      >
        {label}
      </text>
    </g>
  );
}

const topicIcons: Record<string, string> = {
  hallway: "M-13-9H13V9H-13zM-9 2q3-5 6 0m5-5h7m-7 5h6",
  meaning: "M-12-10h24v20h-24zM-7 0h2m4 0h2m4 0h2",
  face: "M-12-11h24v22h-24zM-8 6l5-7 4 5 3-3 4 5M6-6h1",
  library: "M-9-15H9v30H-9zm5 7 9 5-9 5zm2 17h4",
  video: "M-12-10h24v17H0l-7 6V7h-5zM-7-4h14m-14 5h8",
  recap: "M-9-11h18v23H-9zM-5-5h10m-10 5h10m-10 5h6",
};

export function AILabFloor({
  world,
  station,
  topic,
  speaker,
  reducedMotion,
  cameraFace,
  comparison,
  unlocked,
  stationLabels,
  actorLabels,
  sceneLabel,
  cardVerified,
}: {
  world: WorldState;
  station: number;
  topic: string;
  speaker?: string;
  reducedMotion: boolean;
  cameraFace?: (typeof demoFaces)[number];
  comparison?: boolean;
  unlocked?: boolean;
  stationLabels?: readonly string[];
  actorLabels: { teacher: string; student: string };
  sceneLabel?: string;
  cardVerified?: boolean;
}) {
  return (
    <svg className="ai-lab-floor" viewBox="0 0 720 380" aria-hidden="true">
      <rect width="720" height="380" fill="#c6dced" />
      <path d="M0 0h720v76H0z" fill="#b0c9e2" />
      <path d="M0 76h720v286H0z" fill="#e6f2fb" />
      <path
        d="M0 76h720M0 362h720M0 133h720M0 189h720M0 246h720M0 306h720M112 76 55 362M235 76l-25 286M360 76v286M485 76l25 286M608 76l57 286"
        stroke="#c7dced"
        strokeWidth="2"
      />
      <path d="M0 0h45L21 362H0zm720 0h-45l24 362h21z" fill="#8baccb" />
      <rect x="220" y="11" width="280" height="52" rx="7" fill="#537b9f" />
      <rect x="227" y="17" width="266" height="39" rx="5" fill="#eaf8ff" />
      <path
        d="M315 18v38m90-38v38m-178-20h266"
        stroke="#a7c4df"
        strokeWidth="4"
      />
      <g>
        <rect x="55" y="12" width="75" height="83" rx="4" fill="#527793" />
        <rect x="61" y="18" width="63" height="77" rx="3" fill="#d1e4ef" />
        <rect x="70" y="24" width="44" height="28" rx="3" fill="#aed0e5" />
        <circle cx="112" cy="66" r="4" fill="#527793" />
        <path
          d="M566 17h90v54h-90z"
          fill="#2c5772"
          stroke="#87a9c6"
          strokeWidth="5"
        />
        <path
          d="M580 30h58m-58 11h41m-41 11h50"
          stroke="#e1f4fc"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M661 110h26l-3 26h-20z" fill="#ad7553" />
        <path
          d="M674 112q-22-16-11-29 13 6 11 25 1-27 14-31 8 14-14 35"
          fill="#188672"
        />
      </g>
      {sceneLabel && (
        <g>
          <path
            d="M59 95h68l30 72H49z"
            fill="#c6e9e4"
            stroke="#87b8b8"
            strokeWidth="2"
          />
          <rect x="36" y="7" width="144" height="25" rx="6" fill="#183c56" />
          <text
            x="108"
            y="25"
            textAnchor="middle"
            fill="#fff"
            fontSize="16"
            fontWeight="700"
          >
            {sceneLabel}
          </text>
        </g>
      )}
      <g fill="none" stroke="#5582a5" strokeWidth="2" opacity=".7">
        <path d="M148 33h40l14 15h18m-61-27h36l17 13h8m280 5h28l18-16h13m-59 39h34l16-12h15" />
        <circle cx="148" cy="33" r="4" fill="#a5f0dd" />
        <circle cx="159" cy="21" r="4" fill="#a5f0dd" />
        <circle cx="558" cy="23" r="4" fill="#a5f0dd" />
        <circle cx="565" cy="50" r="4" fill="#a5f0dd" />
      </g>
      {topic === "hallway" && (
        <g
          transform={`translate(${SCHOOL_SCANNER.x * 7.2} ${SCHOOL_SCANNER.y * 3.6})`}
        >
          <rect x="-31" y="-21" width="62" height="47" rx="8" fill="#203f58" />
          <rect
            x="-25"
            y="-17"
            width="50"
            height="34"
            rx="5"
            fill="#8ab6cb"
            stroke="#cbe6f3"
            strokeWidth="2"
          />
          <circle
            cx="22"
            cy="21"
            r="3"
            fill={
              cardVerified === undefined
                ? "#f0c561"
                : cardVerified
                  ? "#41d6a4"
                  : "#f17467"
            }
          />
          {cardVerified !== undefined && (
            <g transform="translate(46,-4)">
              <circle r="15" fill={cardVerified ? "#087765" : "#ac382e"} />
              <path
                d={cardVerified ? "M-6 0l4 5 9-10" : "M-5-5l10 10m0-10-10 10"}
                fill="none"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          )}
        </g>
      )}
      {topic === "face" && (
        <g>
          <path
            d="M216 212H430H566"
            fill="none"
            stroke="#7ea6b9"
            strokeWidth="3"
            strokeDasharray="8 8"
          />
          {[FACE_CARD, FACE_TRAY].map((slot) => (
            <rect
              key={slot.x}
              x={slot.x * 7.2 - 22}
              y={slot.y * 3.6 - 17}
              width="44"
              height="34"
              rx="5"
              fill={slot === FACE_TRAY && station === 1 ? "#a4e6d6" : "#d5e9f4"}
              stroke="#678eaa"
              strokeWidth="2"
            />
          ))}
        </g>
      )}
      <rect x="35" y="359" width="650" height="10" rx="5" fill="#bad2e8" />
      {LAB_STATIONS.map((position, index) => (
        <g key={position} transform={`translate(${position * 7.2},118)`}>
          <ellipse
            cy="55"
            rx="78"
            ry="22"
            fill={index === station ? "#b8eadd" : "#d0e0ed"}
          />
          <path
            d="M-65 19v32m130-32v32m-102-22v23m74-23v23"
            stroke="#57758a"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M-63-17h126l15 38H-78z"
            fill={index === station ? "#63bdb0" : "#96b4cd"}
          />
          <path
            d="M-78 21h156v11H-78z"
            fill={index === station ? "#267c74" : "#668caa"}
          />
          {topic === "face" && index === 0 && (
            <g>
              <path
                d="M-48 14l16-27 15 27"
                fill="none"
                stroke="#30485f"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <rect
                x="-56"
                y="-25"
                width="49"
                height="23"
                rx="5"
                fill="#24455e"
              />
              <path d="M-8-20 6-25v22L-8-7z" fill="#24455e" />
              <circle cx="-47" cy="-18" r="3" fill="#8ee6d8" />
              <g transform="translate(14,-34) scale(.66)">
                <DemoFace face={cameraFace ?? demoFaces[0]} />
              </g>
            </g>
          )}
          {index === 1 && (
            <g>
              <rect
                x="-52"
                y="-49"
                width="104"
                height="54"
                rx="6"
                fill="#24455e"
              />
              <rect
                x="-46"
                y="-44"
                width="92"
                height="44"
                rx="2"
                fill="#e8f6ff"
              />
              <path d="M-51 5h102l11 14H-62z" fill="#557f9e" />
              <path
                d="M-25 12h50"
                stroke="#c2d8e9"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {topic === "face" ? (
                <>
                  <g transform="translate(-43,-41) scale(.58)">
                    <DemoFace face={demoFaces[0]} />
                  </g>
                  <g transform="translate(6,-41) scale(.58)">
                    <DemoFace face={cameraFace ?? demoFaces[0]} />
                  </g>
                  <path
                    d="M-2-35v26"
                    stroke={
                      comparison === undefined
                        ? "#96b4cd"
                        : comparison
                          ? "#007e76"
                          : "#a43e32"
                    }
                    strokeWidth="3"
                  />
                </>
              ) : topic === "video" ? (
                <g>
                  <path
                    d="M15-21h23l-3 18H18zM13-24h27"
                    fill="#276ac8"
                    stroke="#1c529c"
                    strokeWidth="2"
                  />
                  <g
                    transform={`translate(${station === 1 && !reducedMotion ? -26 + 53 * Math.min(1, (world.clock % 2600) / 1700) : -26},-30)`}
                  >
                    <path
                      d="M-3 0h6v4l5 4v11h-16v-11l5-4z"
                      fill="#44b5a8"
                      stroke="#006f68"
                      strokeWidth="1.5"
                    />
                  </g>
                  <path d="M-43-4h83" stroke="#8aabc8" strokeWidth="2" />
                </g>
              ) : (
                <path
                  d={topicIcons[topic]}
                  transform="translate(0,-22)"
                  fill="none"
                  stroke="#2168a7"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}
            </g>
          )}
          {index === 0 && topic !== "face" && (
            <g>
              <path
                d="M-39-28h70l18 42h-86z"
                fill="#fff9e9"
                stroke="#698daa"
                strokeWidth="3"
              />
              <path
                d={topicIcons[topic]}
                transform="translate(0,-7)"
                fill="none"
                stroke="#23679d"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}
          {index === 2 &&
            (topic === "face" ? (
              <g>
                <rect
                  x="-25"
                  y="-57"
                  width="50"
                  height="72"
                  rx="9"
                  fill="#213d57"
                />
                <rect
                  x="-21"
                  y="-51"
                  width="42"
                  height="59"
                  rx="6"
                  fill={unlocked ? "#b9ecdb" : "#edf6ff"}
                />
                <rect
                  x="-10"
                  y="-28"
                  width="20"
                  height="16"
                  rx="3"
                  fill={unlocked ? "#087765" : "#315673"}
                />
                <path
                  d={
                    unlocked
                      ? "M-6-28v-6a7 7 0 0 1 14 0"
                      : "M-6-28v-6a6 6 0 0 1 12 0v6"
                  }
                  fill="none"
                  stroke={unlocked ? "#087765" : "#315673"}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {unlocked !== undefined && (
                  <g transform="translate(37,-30)">
                    <circle r="12" fill={unlocked ? "#087765" : "#ac382e"} />
                    <path
                      d={unlocked ? "M-5 0l3 4 7-8" : "M-4-4l8 8m0-8-8 8"}
                      fill="none"
                      stroke="white"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </g>
                )}
                <path
                  d="M-6 3h12"
                  stroke="#315673"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            ) : (
              <g>
                <rect
                  x="-24"
                  y="-34"
                  width="48"
                  height="52"
                  rx="4"
                  fill="#305577"
                />
                <rect
                  x="-19"
                  y="-28"
                  width="38"
                  height="41"
                  rx="3"
                  fill="#fff"
                />
                <path d="M-8-34h16v8H-8z" fill="#7199b5" />
                <path
                  d="M-13-17h26m-26 9h20m-20 9h24"
                  stroke="#6c8ca5"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            ))}
          {stationLabels && (
            <g>
              <rect
                x="-61"
                y="39"
                width="122"
                height="26"
                rx="13"
                fill="#f8fcff"
                stroke="#698dae"
              />
              <text
                y="57"
                textAnchor="middle"
                fill="#163c59"
                fontSize="17"
                fontWeight="750"
              >
                {stationLabels[index]}
              </text>
            </g>
          )}
        </g>
      ))}
      {world.actors.map((actor) => (
        <LabActor
          actor={
            reducedMotion && actor.tween
              ? { ...actor, at: actor.tween.to, tween: undefined }
              : actor
          }
          clock={world.clock}
          label={
            actor.id === "teacher" ? actorLabels.teacher : actorLabels.student
          }
          key={actor.id}
          speaking={speaker === actor.id}
          reducedMotion={reducedMotion}
        />
      ))}
      {topic === "face" &&
        (() => {
          const card = world.props.find((prop) => prop.id === "face-card");
          const position = card?.at ?? FACE_CARD;
          return (
            <g
              transform={`translate(${position.x * 7.2 - 14},${position.y * 3.6 - 14}) scale(.44)`}
            >
              <DemoFace face={cameraFace ?? demoFaces[0]} />
              <rect
                width="64"
                height="64"
                rx="9"
                fill="none"
                stroke="#205caa"
                strokeWidth="4"
              />
            </g>
          );
        })()}
      {topic === "hallway" &&
        world.props
          .filter((prop) => prop.id === SCHOOL_CARD.id)
          .map((prop) => (
            <g
              key={prop.id}
              transform={`translate(${prop.at.x * 7.2} ${prop.at.y * 3.6})`}
            >
              <rect
                x="-18"
                y="-12"
                width="36"
                height="24"
                rx="4"
                fill="#fff"
                stroke="#205caa"
                strokeWidth="2"
              />
              <circle cx="-9" cy="-3" r="3" fill="#bd815e" />
              <path
                d="M-14 5q5-6 10 0M1-4h11M1 1h9M1 6h10"
                fill="none"
                stroke="#305c76"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>
          ))}
    </svg>
  );
}
