// Mouth implementation. Owner: Majid.
export type MouthPose = "rest" | "closed" | "open" | "wide" | "round" | "teeth";
/** Mouth at this module boundary. */
export function Mouth({
  pose = "rest",
  robot = false,
}: {
  pose?: MouthPose;
  robot?: boolean;
}) {
  const lip = robot ? "#5b8c89" : "#9e634e",
    inside = robot ? "#34565c" : "#70453f";
  return (
    <g data-part="mouth" data-mouth={pose} stroke={lip} strokeWidth="1.2">
      {pose === "rest" ? (
        <path d="M-5 17Q0 20 5 17" fill="none" />
      ) : pose === "closed" ? (
        <path d="M-6 17Q0 18 6 17M-4 18Q0 20 4 18" fill="none" />
      ) : pose === "round" ? (
        <ellipse cy="18" rx="3.3" ry="4.5" fill={inside} />
      ) : pose === "teeth" ? (
        <>
          <path d="M-6 15H6L5 20Q0 22-5 20Z" fill={inside} />
          <path d="M-5 15H5V17H-5Z" fill="#f9edda" stroke="none" />
          <path d="M-4 20Q0 18 4 20" fill="none" />
        </>
      ) : (
        <>
          <ellipse
            cy="18"
            rx={pose === "wide" ? 7 : 5}
            ry={pose === "wide" ? 2.6 : 4.8}
            fill={inside}
          />
          <path
            d={pose === "wide" ? "M-5 16H5" : "M-3 14H3"}
            stroke="#f4e5cf"
            strokeWidth="1.4"
          />
          {pose === "open" && (
            <path d="M-2 21Q0 19 2 21" stroke="#bb8175" strokeWidth="1.4" />
          )}
        </>
      )}
    </g>
  );
}
