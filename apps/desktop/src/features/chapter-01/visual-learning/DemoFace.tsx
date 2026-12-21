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
  return (
    <>
      <rect width="64" height="64" rx="9" fill="#def1ff" />
      <path
        d="M6 64q3-17 26-17t26 17"
        fill={face === demoFaces[0] ? "#2168b9" : "#087e76"}
      />
      <ellipse cx="32" cy="32" rx="21" ry="24" fill={face.skin} />
      <path
        d="M11 28q-2-21 21-22 21 0 21 23-8-3-11-13-11 11-31 12z"
        fill={face.hair}
      />
      <circle cx={32 - face.eyes} cy="30" r="2.5" fill="#233041" />
      <circle cx={32 + face.eyes} cy="30" r="2.5" fill="#233041" />
      <path
        d={`M32 31v${face.nose - 28}h4M26 ${face.mouth}q6 5 12 0`}
        fill="none"
        stroke="#7d453f"
        strokeWidth="2"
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
