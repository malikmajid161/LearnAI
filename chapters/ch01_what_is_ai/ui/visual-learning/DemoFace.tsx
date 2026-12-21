export const demoFaces = [
  { skin: "#d69469", hair: "#403049", eyes: 11, nose: 34, mouth: 42 },
  { skin: "#eeb787", hair: "#5a382f", eyes: 15, nose: 39, mouth: 49 },
] as const;

type Face = {
  skin: string;
  hair: string;
  eyes: number;
  nose: number;
  mouth: number;
};

export function DemoFace({
  face,
  markers = false,
}: {
  face: Face;
  markers?: boolean;
}) {
  const saved = face === demoFaces[0];
  return (
    <>
      <rect
        width="64"
        height="64"
        rx="12"
        fill={saved ? "#e6f4ff" : "#e7f7f0"}
      />
      <path d="M6 64q3-17 26-17t26 17" fill={saved ? "#276ac8" : "#087e76"} />
      <path
        d="M23 51q9 8 18 0"
        stroke="#ffffff"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="11" cy="34" r="5" fill={face.skin} />
      <circle cx="53" cy="34" r="5" fill={face.skin} />
      <ellipse cx="32" cy="31" rx="21" ry="23" fill={face.skin} />
      <path
        d={
          saved
            ? "M10 30C8 12 17 5 33 5c13 0 22 9 21 24-8-2-14-7-18-13-8 8-15 12-26 14z"
            : "M10 29c-4-9 1-19 9-20C23 2 37 2 43 8c9 1 15 10 11 22-5 0-9-3-12-7-4 4-10 3-14-1-4 6-11 8-18 7z"
        }
        fill={face.hair}
      />
      <ellipse cx="17" cy="38" rx="4" ry="2.5" fill="#be655b" opacity=".5" />
      <ellipse cx="47" cy="38" rx="4" ry="2.5" fill="#be655b" opacity=".5" />
      {[32 - face.eyes, 32 + face.eyes].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="30" rx="2.9" ry="3.4" fill="#253245" />
          <circle cx={x + 0.7} cy="29" r=".85" fill="#fff" />
        </g>
      ))}
      <path
        d={`M32 32v${face.nose - 29}h3M26 ${face.mouth}q6 6 12 0`}
        fill="none"
        stroke="#723d39"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {markers && (
        <g stroke="#fefefe" strokeWidth="1.6">
          <path
            d={`M${32 - face.eyes} 30H${32 + face.eyes}M32 30V${face.mouth}`}
            strokeDasharray="2 2"
          />
          <circle cx={32 - face.eyes} cy="30" r="2.7" fill="#087e76" />
          <circle cx={32 + face.eyes} cy="30" r="2.7" fill="#087e76" />
          <circle cx="32" cy={face.mouth} r="2.7" fill="#087e76" />
        </g>
      )}
    </>
  );
}

export function compareDemoFace(face: Face) {
  const saved = demoFaces[0];
  return (
    Math.hypot(
      face.eyes - saved.eyes,
      face.nose - saved.nose,
      face.mouth - saved.mouth,
    ) < 5
  );
}
