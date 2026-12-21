// Thought bubble implementation. Owner: Majid.
import { ObjectArt } from "@learnai/stage/classroom";
import type { Actor } from "@learnai/stage/world";

/** Thought Bubble at this module boundary. */
export function ThoughtBubble({
  student,
  memory,
}: {
  student?: Actor;
  memory: string[];
}) {
  if (!student || !memory.length) return null;
  const width = memory.length * 43 + 16;
  const besideRight = student.at.x * 10 + 42 + width < 980;
  const x = besideRight
    ? student.at.x * 10 + 42
    : student.at.x * 10 - width - 42;
  return (
    <g
      data-role="thought-bubble"
      aria-hidden="true"
      transform={`translate(${x} ${student.at.y * 6 - 210})`}
    >
      <rect
        width={width}
        height="51"
        rx="22"
        fill="#fff9e8"
        stroke="#b9cdb7"
        strokeWidth="2"
      />
      <circle cx={besideRight ? -4 : width + 4} cy="59" r="5" fill="#fff9e8" />
      <circle
        cx={besideRight ? -10 : width + 10}
        cy="72"
        r="3"
        fill="#fff9e8"
      />
      {memory.map((id, i) => (
        <g key={id} transform={`translate(${30 + i * 43} 25)`}>
          <ObjectArt
            kind={id === "mouse" ? "mouse" : "usb-" + id}
            size={0.44}
          />
        </g>
      ))}
    </g>
  );
}
