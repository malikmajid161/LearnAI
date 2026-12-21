// Original room and jointed characters for the temporary design preview. Owner: Majid.
import { ObjectArt } from "./Classroom";
const ease = (v: number) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};
function Person({
  x,
  y,
  kind,
  walk,
  reach,
  label,
}: {
  x: number;
  y: number;
  kind: "teacher" | "student" | "robot";
  walk: number;
  reach: number;
  label: string;
}) {
  const robot = kind === "robot",
    skin = kind === "teacher" ? "#c28e6d" : "#dca780",
    coat = robot ? "#6da59a" : kind === "teacher" ? "#355867" : "#e4af4e";
  const swing = Math.sin(walk) * 10,
    bob = Math.abs(Math.sin(walk)) * 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="7" rx="29" ry="9" fill="#284352" opacity=".14" />
      <path
        d={`M-10-39L${-12 + swing} -7M11-39L${13 - swing} -7`}
        stroke="#344856"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d={`M${-21 + swing} -4h18M${6 - swing} -4h19`}
        stroke="#223743"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <g transform={`translate(0 ${-bob})`}>
        <path d="M-21-90Q0-102 23-87L26-39Q0-29-25-40Z" fill={coat} />
        <path
          d="M-21-82L-32-61L-25-44"
          fill="none"
          stroke={robot ? "#518d85" : skin}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d={`M21-82L${32 + reach * 9} ${-65 - reach * 13}L${35 + reach * 25} ${-48 - reach * 28}`}
          fill="none"
          stroke={robot ? "#518d85" : skin}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle
          cx={35 + reach * 25}
          cy={-48 - reach * 28}
          r="6"
          fill={robot ? "#a5d5c6" : skin}
        />
        <rect
          x="-6"
          y="-105"
          width="14"
          height="17"
          rx="5"
          fill={robot ? "#8cbfb0" : skin}
        />
        {robot ? (
          <>
            <rect
              x="-32"
              y="-151"
              width="67"
              height="50"
              rx="18"
              fill="#abd5c6"
              stroke="#457b73"
              strokeWidth="3"
            />
            <rect
              x="-24"
              y="-140"
              width="51"
              height="27"
              rx="10"
              fill="#274958"
            />
            <path d="M0-151v-13" stroke="#457b73" strokeWidth="3" />
            <circle cy="-166" r="5" fill="#dfaa40" />
          </>
        ) : (
          <>
            <ellipse cy="-125" rx="30" ry="34" fill={skin} />
            <path
              d="M-30-121Q-39-157-11-163Q19-174 31-143L31-120L20-143Q-2-130-18-145L-25-120Z"
              fill="#34404c"
            />
            <ellipse cx="-29" cy="-122" rx="5" ry="8" fill={skin} />
            <ellipse cx="30" cy="-122" rx="5" ry="8" fill={skin} />
          </>
        )}
        <g fill={robot ? "#b9ead4" : "#fffaf0"}>
          {[-10, 12].map((xx) => (
            <g key={xx}>
              <ellipse cx={xx} cy="-126" rx="6" ry="7" />
              {!robot && (
                <ellipse cx={xx + 2} cy="-125" rx="3" ry="4" fill="#233946" />
              )}
            </g>
          ))}
        </g>
        <path
          d="M-7-110Q2-105 10-111"
          fill="none"
          stroke={robot ? "#457b73" : "#8c5f50"}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {kind === "teacher" && (
          <g fill="none" stroke="#52616b" strokeWidth="2">
            <rect x="-21" y="-135" width="19" height="18" rx="6" />
            <rect x="3" y="-135" width="19" height="18" rx="6" />
            <path d="M-2-128h5" />
          </g>
        )}
      </g>
      <text
        y="34"
        textAnchor="middle"
        fontSize="14"
        fill="#344653"
        fontWeight="600"
      >
        {label}
      </text>
    </g>
  );
}
/** Only display state enters this room; it does not know a lesson or compute predictions. */
export function DiscoveryRoom({
  progress,
  focus,
  showRobot,
  labels,
}: {
  progress: number;
  focus: "teacher" | "student" | "robot";
  showRobot: boolean;
  labels: { teacher: string; student: string; robot: string; usb: string };
}) {
  const p = Math.max(0, Math.min(1, progress)),
    travel = ease(p / 0.32),
    reach = ease((p - 0.34) / 0.2) * (1 - ease((p - 0.84) / 0.16));
  const teacherX = focus === "teacher" ? 220 + travel * 75 : 295,
    studentX = focus === "student" ? 530 + travel * 65 : 565;
  const ownerX =
    focus === "teacher" ? teacherX : focus === "student" ? studentX : 735;
  const held = p > 0.54 && p < 0.87;
  return (
    <svg
      className="discovery-room"
      viewBox="0 0 1000 520"
      role="img"
      aria-label={labels.usb}
    >
      <defs>
        <linearGradient id="discovery-wall" x2="0" y2="1">
          <stop stopColor="#e6ece8" />
          <stop offset="1" stopColor="#d1ddd8" />
        </linearGradient>
        <linearGradient id="discovery-floor" x2="0" y2="1">
          <stop stopColor="#e4d5b9" />
          <stop offset="1" stopColor="#d2bd98" />
        </linearGradient>
      </defs>
      <rect width="1000" height="520" rx="20" fill="url(#discovery-wall)" />
      <path d="M0 0h95v340L0 410Z" fill="#bdcec9" />
      <path d="M1000 0H905V340l95 70Z" fill="#bdcec9" />
      <path
        d="M0 410L95 330H905L1000 410V520H0Z"
        fill="url(#discovery-floor)"
      />
      <g stroke="#c4af8b" opacity=".5">
        <path d="M0 450H1000M0 500H1000M260 330L170 520M500 330V520M740 330L830 520" />
      </g>
      <rect x="142" y="42" width="185" height="189" rx="9" fill="#f8f8eb" />
      <rect x="152" y="52" width="165" height="168" rx="4" fill="#b9d5d1" />
      <path d="M235 52V220M152 136H317" stroke="#f8f8eb" strokeWidth="9" />
      <circle cx="281" cy="86" r="23" fill="#ffe4a4" />
      <path d="M152 195Q225 147 317 184V220H152Z" fill="#8caf99" />
      <rect x="760" y="80" width="98" height="188" rx="8" fill="#96ada3" />
      <path d="M770 140H848M770 204H848" stroke="#e4e9df" strokeWidth="7" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x={775 + i * 13}
          y={100 + (i % 2) * 8}
          width="9"
          height={33 - (i % 2) * 8}
          rx="2"
          fill={["#ddad63", "#6c8e88", "#e4ccb0"][i % 3]}
        />
      ))}
      <path
        d="M116 307Q67 249 91 239Q128 251 116 307M116 300Q151 236 165 251Q164 289 116 310"
        fill="#6c9680"
      />
      <path d="M98 303h40l-7 49h-25Z" fill="#c38f69" />
      <ellipse
        cx="475"
        cy="395"
        rx="168"
        ry="21"
        fill="#5d705e"
        opacity=".13"
      />
      <path
        d="M334 315L363 298H647L676 315L648 332H361Z"
        fill="#edc98d"
        stroke="#b18b57"
        strokeWidth="2"
      />
      <path d="M359 331V409M649 331V409" stroke="#9e8059" strokeWidth="12" />
      <path d="M335 315H676V330H335Z" fill="#c49c63" />
      <Person
        x={teacherX}
        y={416}
        kind="teacher"
        walk={focus === "teacher" && p < 0.32 ? travel * Math.PI * 4 : 0}
        reach={focus === "teacher" ? reach : 0}
        label={labels.teacher}
      />
      <Person
        x={studentX}
        y={440}
        kind="student"
        walk={focus === "student" && p < 0.32 ? travel * Math.PI * 4 : 0}
        reach={focus === "student" ? reach : 0}
        label={labels.student}
      />
      {showRobot && (
        <Person
          x={735}
          y={421}
          kind="robot"
          walk={0}
          reach={focus === "robot" ? reach : 0}
          label={labels.robot}
        />
      )}
      <g
        transform={`translate(${held ? ownerX + 35 + reach * 25 : 425} ${held ? (focus === "student" ? 440 : 416) - 48 - reach * 28 : 306})`}
      >
        <ObjectArt kind="usb-metal" size={0.85} />
      </g>
      <g transform="translate(520 308)">
        <ObjectArt kind="usb-plastic" size={0.7} />
      </g>
      <g transform="translate(598 307)">
        <ObjectArt kind="mouse" size={0.65} />
      </g>
    </svg>
  );
}
