// Classroom implementation. Owner: Majid.
import { useId, type ReactNode } from "react";
import computerObjects from "./assets/computer-objects.webp";
import { actorHand, type Actor, type WorldState } from "./world";
import { Mouth, type MouthPose } from "./Mouth";
import { walkingPose, bendJoint } from "./presentation";
export { LearningObject } from "./LearningObject";
export { presenterAt, assistantAt } from "./presentation";
export type { MouthPose } from "./Mouth";

/** Object Art at this module boundary. */
export function ObjectArt({ kind, size = 1 }: { kind: string; size?: number }) {
  const metalId = useId().replace(/:/g, "") + "metal";
  const plasticId = metalId + "plastic";
  if (kind.startsWith("usb") || kind === "mouse") {
    const column =
      kind === "mouse" ? 2 : /plastic|compact|new-b/.test(kind) ? 1 : 0;
    return (
      <svg
        x={-48 * size}
        y={-28 * size}
        width={96 * size}
        height={56 * size}
        viewBox={`${column * 724} 100 724 540`}
        overflow="hidden"
        aria-hidden="true"
      >
        <image href={computerObjects} width="2172" height="724" />
      </svg>
    );
  }
  if (["phone", "paper", "book"].includes(kind))
    return (
      <g transform={`scale(${size})`}>
        {kind === "phone" ? (
          <>
            <rect
              x="-16"
              y="-29"
              width="33"
              height="60"
              rx="6"
              fill="#34575f"
              stroke="#243d47"
              strokeWidth="2"
            />
            <rect
              x="-12"
              y="-21"
              width="25"
              height="40"
              rx="2"
              fill="#d2e3d3"
            />
            <path d="M-8-11H7M-8-4H4M-8 3H8" stroke="#7bada2" strokeWidth="3" />
            <circle cy="25" r="2" fill="#a9c9b8" />
          </>
        ) : kind === "book" ? (
          <>
            <path
              d="M-24-26H20V29H-24Q-29 25-29 21V-20Q-29-26-24-26Z"
              fill="#b8905d"
              stroke="#715f48"
              strokeWidth="2"
            />
            <path d="M-23-25V26M-21 23H19" stroke="#e9d9af" strokeWidth="3" />
            <rect
              x="-13"
              y="-16"
              width="25"
              height="23"
              rx="2"
              fill="#e0c996"
            />
            <path d="M-10 16H10" stroke="#d4bd87" strokeWidth="2" />
          </>
        ) : (
          <>
            <path
              d="M-21-27H14L24-17V29H-21Z"
              fill="#fbf5de"
              stroke="#aaa88a"
              strokeWidth="1.5"
            />
            <path
              d="M14-27V-17H24M-13-8H15M-13 1H15M-13 10H10"
              stroke="#bbcab6"
              strokeWidth="2"
            />
          </>
        )}
      </g>
    );
  if (kind === "pencil")
    return (
      <g transform={`scale(${size}) rotate(-42)`}>
        <path
          d="M-25-4H17V5H-25Z"
          fill="#deb563"
          stroke="#8c7048"
          strokeWidth="1.5"
        />
        <path d="M17-4L30 0L17 5Z" fill="#ead7ae" />
        <path d="M26-1L30 0L26 2Z" fill="#3d4b50" />
        <path d="M-25-4H-19V5H-25Z" fill="#c08372" />
      </g>
    );
  const mouse = kind.includes("mouse"),
    swivel = kind.includes("swivel");
  const plastic =
    kind.includes("plastic") ||
    kind.includes("new-b") ||
    kind.includes("compact");
  return (
    <g
      transform={`scale(${size})`}
      data-material={mouse ? "mouse" : plastic ? "plastic" : "metal"}
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={metalId} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#eef1f0" />
          <stop offset=".34" stopColor="#d6dfe0" />
          <stop offset=".58" stopColor="#a3b3b8" />
          <stop offset="1" stopColor="#e0e8e8" />
        </linearGradient>
        <linearGradient id={plasticId} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#5eaba8" />
          <stop offset="1" stopColor="#287a7e" />
        </linearGradient>
      </defs>
      {mouse ? (
        <g stroke="#41606a" strokeWidth="1.6">
          <ellipse
            cy="22"
            rx="19"
            ry="3"
            fill="#30474d"
            opacity=".1"
            stroke="none"
          />
          <path
            d="M-21 12C-26-8-18-29 0-29S26-8 21 12Q17 27 0 27T-21 12Z"
            fill={kind.includes("alt") ? "#92b4ba" : "#e8b55f"}
          />
          <path d="M-18 5Q0 15 18 5M0-27V-4" stroke="#bd8841" fill="none" />
          <path
            d="M-14-12Q-12-23-4-24"
            stroke="#fae0a2"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <rect
            x="-3"
            y="-18"
            width="6"
            height="12"
            rx="3"
            fill="#50666a"
            stroke="none"
          />
          <path d="M-1-15V-9" stroke="#afc2ba" strokeWidth="1" />
        </g>
      ) : (
        <g
          transform={
            swivel
              ? "rotate(-18)"
              : kind.includes("compact")
                ? "scale(.68 1.1)"
                : undefined
          }
        >
          <ellipse cx="0" cy="15" rx="33" ry="3" fill="#30474d" opacity=".1" />
          <rect
            x="11"
            y="-9"
            width="22"
            height="19"
            rx="1.7"
            fill={`url(#${metalId})`}
            stroke="#71868d"
            strokeWidth="1.5"
          />
          <path d="M15-6H29M15 7H29" stroke="#f6f8f5" strokeWidth="1" />
          <rect x="20" y="-5" width="6" height="3" rx=".6" fill="#647c83" />
          <rect x="20" y="3" width="6" height="3" rx=".6" fill="#647c83" />
          {plastic ? (
            <g>
              <rect
                x="-32"
                y="-15"
                width="49"
                height="31"
                rx="11"
                fill={`url(#${plasticId})`}
                stroke="#396a70"
                strokeWidth="1.6"
              />
              <path
                d="M-25-10Q-14-13 9-10"
                stroke="#8cc2b9"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M9-12V13M-24-3V5M-19-3V5M-14-3V5"
                stroke="#3d7d7f"
                strokeWidth="1.3"
              />
              <ellipse cx="-25" cy="9" rx="2.5" ry="1.8" fill="#d6e8d7" />
            </g>
          ) : (
            <g>
              <rect
                x="-31"
                y="-12"
                width="47"
                height="25"
                rx={swivel ? 8 : 3.5}
                fill={`url(#${metalId})`}
                stroke="#788c93"
                strokeWidth="1.5"
              />
              <path
                d="M-25-8H10M-25 10H11"
                stroke="#f4f6f2"
                strokeWidth="1.2"
              />
              <path
                d="M-15-4H3M-15-1H3M-15 2H-2"
                stroke="#9aabad"
                strokeWidth=".65"
                opacity=".75"
              />
              <circle cx="-23" cy="0" r="3.3" fill="#647d83" />
              <circle cx="-23" cy="0" r="1.4" fill="#e5e9dc" />
              {swivel && (
                <path
                  d="M-24-15H7V17H-24Q-33 0-24-15Z"
                  fill="none"
                  stroke="#caa867"
                  strokeWidth="4.5"
                />
              )}
            </g>
          )}
        </g>
      )}
    </g>
  );
}

/** Arm at this module boundary. */
function Arm({
  shoulder,
  hand,
  sleeve,
}: {
  shoulder: [number, number];
  hand: [number, number];
  sleeve: string;
}) {
  const elbow = bendJoint(shoulder, hand, 32, 35, shoulder[0] < 0 ? 1 : -1);
  return (
    <g data-part="arm" strokeLinecap="round" strokeLinejoin="round">
      <path
        d={`M${shoulder}L${elbow}`}
        fill="none"
        stroke={sleeve}
        strokeWidth="15"
      />
      <path
        d={`M${elbow}L${hand}`}
        fill="none"
        stroke="#ce9875"
        strokeWidth="9"
      />
      <g transform={`translate(${hand})`}>
        <ellipse rx="5.5" ry="7" fill="#dca783" />
        <path d="M-3 1V5M0 2V6M3 2V5" stroke="#b77d5e" strokeWidth=".7" />
        <path d="M-4-2L-7 1" stroke="#dca783" strokeWidth="4" />
      </g>
    </g>
  );
}
/** Character at this module boundary. */
function Character({
  actor,
  clock,
  speaking,
  mouth,
}: {
  actor: Actor;
  clock: number;
  speaking: boolean;
  mouth?: MouthPose;
}) {
  const robot = actor.rig === "robot",
    teacher = actor.rig === "teacher";
  const scale = teacher ? 1.03 : robot ? 0.96 : 0.91;
  const { swing, leftLift, rightLift, bob } = walkingPose(actor, clock);
  const hip = robot ? -68 : teacher ? -80 : -67,
    shoulder = robot ? -119 : teacher ? -139 : -119;
  const head = robot ? -161 : teacher ? -179 : -155;
  const hand = actorHand(actor),
    right: [number, number] = [
      ((hand.x - actor.at.x) * 10) / scale,
      ((hand.y - actor.at.y) * 6) / scale,
    ];
  const sleeve = robot ? "#83b9bc" : teacher ? "#e9dfca" : "#e9e5d8";
  const gaze = actor.hand ? Math.sign(actor.hand.x - actor.at.x) * 1.8 : 1;
  const blinkTime =
    (Math.max(0, clock) + (robot ? 1300 : teacher ? 0 : 700)) % 4700;
  const eyeOpen = blinkTime > 4100 && blinkTime < 4240 ? 0.12 : 1;
  const headTilt =
    (actor.move === "react" ? -5 : actor.move === "reach" ? 3 : 0) +
    (speaking ? Math.sin(clock / 480) * 1.1 : Math.sin(clock / 1500) * 0.5);
  return (
    <g
      data-character={actor.id}
      data-move={actor.move}
      transform={`translate(${actor.at.x * 10} ${actor.at.y * 6}) scale(${scale})`}
    >
      <ellipse cx="1" cy="3" rx="33" ry="7" fill="#26434b" opacity=".14" />
      <g
        data-part="legs"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g data-part="left-leg">
          <path
            d={`M-12 ${hip}L${-13 + swing * 0.45} ${hip * 0.49}L${-14 + swing} ${-8 - leftLift}`}
            stroke={robot ? "#477c88" : "#384d61"}
            strokeWidth={teacher ? 16 : 14}
          />
          <path
            d={`M${-21 + swing} ${-6 - leftLift}h20`}
            stroke="#263c49"
            strokeWidth="9"
          />
        </g>
        <g data-part="right-leg">
          <path
            d={`M12 ${hip}L${14 - swing * 0.45} ${hip * 0.49}L${15 - swing} ${-8 - rightLift}`}
            stroke={robot ? "#5f9399" : "#455b6d"}
            strokeWidth={teacher ? 16 : 14}
          />
          <path
            d={`M${8 - swing} ${-6 - rightLift}h21`}
            stroke="#263c49"
            strokeWidth="9"
          />
        </g>
      </g>
      <g transform={`translate(0 ${-bob})`}>
        <rect
          data-part="neck"
          x="-8"
          y={head + 17}
          width="16"
          height="22"
          rx="5"
          fill={robot ? "#5b8f95" : "#c58e6c"}
        />
        <path
          data-part="torso"
          d={`M-23 ${shoulder - 6} Q-32 ${shoulder + 1} -30 ${shoulder + 19} L-25 ${hip + 3} Q0 ${hip + 10} 25 ${hip + 3} L30 ${shoulder + 19} Q32 ${shoulder + 1} 23 ${shoulder - 6} Z`}
          fill={robot ? "#a4d0cd" : sleeve}
          stroke={robot ? "#477b83" : "#b4b5a6"}
          strokeWidth="1.5"
        />
        {robot ? (
          <>
            <rect
              x="-20"
              y={shoulder + 7}
              width="40"
              height="32"
              rx="8"
              fill="#e3eee0"
              stroke="#6b9e9b"
            />
            <circle cy={shoulder + 23} r="7" fill="#dbb969" />
            <path d={`M-15 ${hip + 3}H15`} stroke="#608f94" strokeWidth="3" />
          </>
        ) : (
          <g data-part="clothes">
            <path
              d={`M-10 ${shoulder - 6}L0 ${shoulder + 8}L-5 ${hip + 2}H-25L-28 ${shoulder + 9}Z M10 ${shoulder - 6}L0 ${shoulder + 8}L5 ${hip + 2}H25L28 ${shoulder + 9}Z`}
              fill={teacher ? "#35676a" : "#58748a"}
            />
            <path
              d={`M-10 ${shoulder - 6}L0 ${shoulder + 8}L10 ${shoulder - 6}`}
              fill="#fbf3e4"
              stroke="#c5c5b5"
              strokeWidth="1"
            />
            {!teacher && (
              <path
                d={`M-3 ${shoulder + 5}H3L5 ${shoulder + 25}L0 ${shoulder + 30}L-5 ${shoulder + 25}Z`}
                fill="#b08054"
              />
            )}
            <path
              d={`M10 ${shoulder + 25}h10`}
              stroke="#8ba4a0"
              strokeWidth="2"
            />
            {[18, 31, 44].map((y) => (
              <circle key={y} cx="0" cy={shoulder + y} r="1.4" fill="#cdbf9b" />
            ))}
          </g>
        )}
        <Arm
          shoulder={[-26, shoulder + 6]}
          hand={[-35 - swing * 0.3, hip - 3]}
          sleeve={sleeve}
        />
        <Arm
          shoulder={[26, shoulder + 6]}
          hand={[right[0], right[1] + bob]}
          sleeve={sleeve}
        />
        <g
          data-part="head"
          transform={`translate(0 ${head}) rotate(${headTilt})`}
        >
          {robot ? (
            <>
              <path d="M0-28V-38" stroke="#4b7c85" strokeWidth="3" />
              <circle cy="-40" r="4" fill="#e5b862" />
              <rect
                x="-32"
                y="-28"
                width="64"
                height="51"
                rx="17"
                fill="#c0dbd2"
                stroke="#4d7a82"
                strokeWidth="2.5"
              />
              <rect
                x="-25"
                y="-19"
                width="50"
                height="28"
                rx="10"
                fill="#264954"
              />
              <path
                d="M-34-10h-5v17h5M34-10h5v17h-5"
                fill="#77aaa9"
                stroke="#4d7a82"
                strokeWidth="2"
              />
            </>
          ) : (
            <g>
              <ellipse cx="-23" cy="0" rx="5" ry="8" fill="#cc9573" />
              <ellipse cx="23" cy="0" rx="5" ry="8" fill="#cc9573" />
              <path
                d="M-23-10Q-25-30 0-30Q25-30 23-10L21 14Q15 29 0 30Q-15 29-21 14Z"
                fill="#dca783"
              />
              <path
                d="M-23-3Q-30-24-13-31Q4-39 21-25L24-8L17-17Q4-12-9-21L-19-10L-20 4Z"
                fill={teacher ? "#343a48" : "#3c4145"}
              />
              {teacher && (
                <>
                  <path
                    d="M-19 15Q0 33 19 15Q13 33 0 34Q-13 33-19 15"
                    fill="#b77d5f"
                    opacity=".18"
                  />
                  <path
                    d="M-16-9q5-3 10-1M6-10q5-2 10 1"
                    fill="none"
                    stroke="#5b4e45"
                    strokeWidth="1.7"
                  />
                </>
              )}
              <path
                d="M2-1L4 8L0 9"
                fill="none"
                stroke="#bb7d5e"
                strokeWidth="1.2"
              />
              <path
                d="M-15 12h4M13 12h3"
                stroke="#d29176"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          )}
          <g
            data-part="eyes"
            transform={`translate(${gaze} 0) scale(1 ${eyeOpen})`}
          >
            {[-9, 9].map((x) => (
              <g key={x}>
                <ellipse
                  cx={x}
                  cy={robot ? -5 : -1}
                  rx={robot ? 4 : 3.5}
                  ry={robot ? 5 : 4}
                  fill={robot ? "#b7e4d3" : "#fff5e7"}
                />
                {!robot && (
                  <>
                    <ellipse
                      cx={x + 0.5}
                      cy="0"
                      rx="2.1"
                      ry="2.8"
                      fill="#35414a"
                    />
                    <circle cx={x + 1.1} cy="-1" r=".7" fill="#fff" />
                  </>
                )}
              </g>
            ))}
          </g>
          <Mouth pose={speaking ? (mouth ?? "rest") : "rest"} robot={robot} />
          {teacher && (
            <g stroke="#4a5657" strokeWidth="1.7" fill="none">
              <rect x="-18" y="-7" width="15" height="13" rx="5" />
              <rect x="3" y="-7" width="15" height="13" rx="5" />
              <path d="M-3-2H3M-18-2L-23-5M18-2L23-5" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

/** Reuse the existing rig in another state-driven room without lesson knowledge. */
export function GuidedCharacter(props: Parameters<typeof Character>[0]) {
  return <Character {...props} />;
}

export interface ClassroomProps {
  state: WorldState;
  title: string;
  labels: Record<string, string>;
  board?: ReactNode;
  backgroundUrl?: string;
  foreground?: ReactNode;
  speaker?: string;
  speaking?: boolean;
  mouth?: MouthPose;
  covers?: number;
  reduceMotion?: boolean;
}
/** Classroom at this module boundary. */
export function Classroom({
  state,
  title,
  labels,
  board,
  backgroundUrl,
  foreground,
  speaker,
  speaking,
  mouth,
  covers = 3,
  reduceMotion = false,
}: ClassroomProps) {
  return (
    <svg
      className="classroom"
      viewBox="0 0 1000 600"
      role="img"
      aria-label={title}
      data-reduce-motion={String(reduceMotion)}
    >
      {backgroundUrl ? (
        <image
          href={backgroundUrl}
          width="1000"
          height="600"
          preserveAspectRatio="none"
          data-background="natural-classroom"
        />
      ) : (
        <>
          <defs>
            <linearGradient id="wall" x2="0" y2="1">
              <stop stopColor="#f5edda" />
              <stop offset="1" stopColor="#eee3cd" />
            </linearGradient>
            <linearGradient id="floor" x2="0" y2="1">
              <stop stopColor="#d9c7a9" />
              <stop offset="1" stopColor="#c7ad89" />
            </linearGradient>
            <linearGradient id="sky" x2="0" y2="1">
              <stop stopColor="#b1d9df" />
              <stop offset="1" stopColor="#e3eee0" />
            </linearGradient>
          </defs>
          <rect width="1000" height="600" fill="url(#wall)" />
          <path d="M0 31H1000M0 35H1000" stroke="#ded2ba" strokeWidth="2" />
          <g data-background="ceiling-light">
            <path d="M426 0V17M574 0V17" stroke="#9d9c89" strokeWidth="2" />
            <rect
              x="402"
              y="16"
              width="195"
              height="12"
              rx="5"
              fill="#dddcc9"
              stroke="#aaa994"
            />
            <rect x="412" y="23" width="174" height="7" rx="3" fill="#fff8cf" />
          </g>
          <rect y="419" width="1000" height="181" fill="url(#floor)" />
          <path
            d="M0 420H1000M0 480H1000M0 555H1000M250 420L160 600M500 420V600M750 420L840 600"
            stroke="#b99e7a"
            opacity=".5"
            fill="none"
          />
          <path d="M0 410H1000" stroke="#9c896d" strokeWidth="12" />
          <g data-background="window">
            <path
              d="M24 56H219"
              stroke="#8f8a72"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M24 60H48L43 307H24Z M195 60H219V307H204Z"
              fill="#b4bfab"
            />
            <path
              d="M30 65V297M36 65V297M210 65V297"
              stroke="#a2b29e"
              strokeWidth="2"
            />
            <rect
              x="34"
              y="66"
              width="174"
              height="247"
              rx="9"
              fill="#fbf6e9"
              stroke="#b6a58d"
              strokeWidth="4"
            />
            <rect
              x="46"
              y="78"
              width="150"
              height="222"
              rx="4"
              fill="url(#sky)"
            />
            <circle cx="161" cy="116" r="24" fill="#f8e1a0" />
            <path d="M46 266Q105 211 196 257V300H46" fill="#8cad8b" />
            <path
              d="M65 300V228M156 300V238"
              stroke="#718e75"
              strokeWidth="6"
            />
            <path d="M121 78V300M46 188H196" stroke="#fbf6e9" strokeWidth="8" />
            <path d="M201 104L467 419H204Z" fill="#fff1b5" opacity=".15" />
          </g>
          <rect
            x="237"
            y="58"
            width="555"
            height="263"
            rx="10"
            fill="#ac8860"
          />
          <rect x="246" y="67" width="537" height="242" rx="5" fill="#234f51" />
          <path d="M252 315H786" stroke="#e3c99d" strokeWidth="8" />
          <rect x="695" y="306" width="33" height="9" rx="3" fill="#a0b19a" />
          <path
            d="M734 310H750"
            stroke="#eee8ce"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle
            cx="866"
            cy="89"
            r="29"
            fill="#fff7e4"
            stroke="#9d896c"
            strokeWidth="4"
          />
          <path
            d="M866 69V89L882 96"
            stroke="#416365"
            strokeWidth="3"
            fill="none"
          />
          <g data-background="shelf">
            <rect
              x="830"
              y="156"
              width="139"
              height="251"
              rx="7"
              fill="#b18d64"
            />
            <path
              d="M840 235H959M840 316H959"
              stroke="#e0c39b"
              strokeWidth="9"
            />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect
                key={i}
                x={846 + i * 17}
                y={176 + (i % 2) * 7}
                width="12"
                height={54 - (i % 2) * 7}
                rx="2"
                fill={["#6e9892", "#e7bf71", "#ce8d72"][i % 3]}
              />
            ))}
            <path
              d="M850 290h90M850 280h80M850 270h85"
              stroke="#ede0bc"
              strokeWidth="7"
            />
            <rect
              x="853"
              y="345"
              width="90"
              height="44"
              rx="7"
              fill="#829c91"
            />
          </g>
          <g data-background="plant">
            <path
              d="M65 416V355M65 380Q24 365 31 340Q63 343 65 380M66 367Q106 351 102 327Q66 332 66 367"
              fill="#6e967e"
              stroke="#5a7d67"
              strokeWidth="3"
            />
            <path d="M42 400H89L81 439H50Z" fill="#c28262" />
          </g>
          <g
            data-background="desks"
            fill="#c29764"
            stroke="#886d50"
            strokeWidth="3"
          >
            <ellipse
              cx="286"
              cy="569"
              rx="113"
              ry="11"
              fill="#8a795e"
              opacity=".12"
              stroke="none"
            />
            <ellipse
              cx="716"
              cy="569"
              rx="113"
              ry="11"
              fill="#8a795e"
              opacity=".12"
              stroke="none"
            />
            <path
              d="M205 465L198 568M365 465L374 568M635 465L627 568M794 465L803 568"
              stroke="#73847b"
              strokeWidth="7"
            />
            <path
              d="M200 536H370M629 536H800"
              stroke="#8f9b86"
              strokeWidth="4"
            />
            <path
              d="M179 473L203 450H368L392 473Z M609 473L633 450H798L822 473Z"
              fill="#d6b481"
              stroke="#ac8b61"
              strokeWidth="2"
            />
            <rect x="179" y="472" width="213" height="16" rx="6" />
            <rect x="609" y="472" width="213" height="16" rx="6" />
            <path
              d="M193 479H375M623 479H806"
              stroke="#deb983"
              strokeWidth="1"
            />
            <g stroke="#7d8b7a" strokeWidth="5" fill="#91aa97">
              <path d="M204 547L199 597M251 547L259 597M779 547L772 597M826 547L834 597" />
              <rect
                x="200"
                y="504"
                width="54"
                height="47"
                rx="7"
                strokeWidth="2"
              />
              <rect
                x="775"
                y="504"
                width="54"
                height="47"
                rx="7"
                strokeWidth="2"
              />
              <path
                d="M199 550H258M773 550H833"
                stroke="#758c79"
                strokeWidth="8"
              />
            </g>
            <path
              d="M331 457H366L376 469H338Z"
              fill="#f3ead2"
              stroke="#cbc3a9"
              strokeWidth="1"
            />
            <path
              d="M744 455H775L788 468H752Z"
              fill="#ece5ca"
              stroke="#cbc3a9"
              strokeWidth="1"
            />
          </g>
        </>
      )}
      <g data-background="table">
        <ellipse
          cx="512"
          cy="518"
          rx="157"
          ry="13"
          fill="#7b7058"
          opacity=".12"
        />
        <path
          d="M351 413L370 399H657L676 413Z"
          fill="#dec18e"
          stroke="#b18e60"
          strokeWidth="2"
        />
        <path d="M372 426V516M655 426V516" stroke="#8c7154" strokeWidth="12" />
        <rect
          x="350"
          y="411"
          width="326"
          height="18"
          rx="6"
          fill="#c49966"
          stroke="#aa8053"
          strokeWidth="2"
        />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <ellipse
              cx={402 + i * 104}
              cy="405"
              rx="42"
              ry="8"
              fill="#b7c7bf"
            />
            {i >= 3 - covers && (
              <path
                d={`M${365 + i * 104} 401Q${402 + i * 104} 342 ${439 + i * 104} 401Z`}
                fill="#dce2ce"
                stroke="#a6b6a7"
                strokeWidth="2"
              />
            )}
          </g>
        ))}
      </g>
      <g transform={backgroundUrl ? "translate(0 -4) scale(1 .96)" : undefined}>
        {board}
      </g>
      {state.actors
        .filter((a) => !a.hidden && a.at.x >= -3 && a.at.x <= 103)
        .map((a) => (
          <g key={a.id}>
            <Character
              actor={a}
              clock={reduceMotion ? 0 : state.clock}
              speaking={Boolean(speaking && speaker === a.id)}
              mouth={mouth}
            />
            <g transform={`translate(${a.at.x * 10} ${a.at.y * 6 + 24})`}>
              <rect
                x="-47"
                y="-12"
                width="94"
                height="22"
                rx="11"
                fill="#fff9e9"
                opacity=".96"
              />
              <text
                textAnchor="middle"
                y="3"
                fill="#31545b"
                fontSize="12"
                fontWeight="600"
              >
                {labels[a.id]}
              </text>
            </g>
          </g>
        ))}
      {state.props
        .filter((p) => !p.hidden)
        .map((p) => (
          <g
            key={p.id}
            data-prop={p.id}
            data-held-by={p.heldBy ?? ""}
            transform={`translate(${p.at.x * 10} ${p.at.y * 6})`}
          >
            <ObjectArt kind={p.asset} size={0.7} />
          </g>
        ))}
      {foreground}
    </svg>
  );
}

export { DiscoveryRoom } from "./DiscoveryRoom";

export { CastArt } from "./CastArt";
