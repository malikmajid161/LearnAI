// Draws neutral learning props from visual attributes, without model or lesson logic. Owner: Majid.
export function LearningObject({
  kind,
  x = 0,
  y = 0,
  size = 64,
  value = 0.5,
  secondary = 0.5,
  damaged = false,
}: {
  kind: "ball" | "book" | "fruit" | "plant";
  x?: number;
  y?: number;
  size?: number;
  value?: number;
  secondary?: number;
  damaged?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size / 64})`}
      aria-hidden="true"
    >
      {kind === "ball" && (
        <>
          <ellipse
            cx="32"
            cy="58"
            rx="25"
            ry="4"
            fill="#29364c"
            opacity=".12"
          />
          <circle
            cx="32"
            cy="30"
            r={19 + value * 8}
            fill="#e4ad54"
            stroke="#80552c"
            strokeWidth="2"
          />
          <path
            d="M12 28Q32 36 52 28M30 7Q39 30 30 53M17 12Q28 29 16 46"
            fill="none"
            stroke="#80552c"
            strokeWidth="1.5"
          />
        </>
      )}
      {kind === "book" && (
        <>
          <rect
            x="10"
            y="7"
            width="43"
            height="51"
            rx="5"
            fill="#edf0f4"
            stroke="#657084"
          />
          <rect
            x="8"
            y="4"
            width="42"
            height="50"
            rx="5"
            fill="#7aa6bd"
            stroke="#456783"
            strokeWidth="2"
          />
          <rect
            x="8"
            y="5"
            width={4 + value * 8}
            height="48"
            rx="2"
            fill="#456783"
          />
          <path d="M21 14H42M21 20H37" stroke="#f8f6fc" strokeWidth="3" />
          <rect
            x="21"
            y="29"
            width="21"
            height={5 + secondary * 15}
            rx="3"
            fill="#dce9e8"
          />
          <path d="M18 58H50" stroke="#a0a9b7" />
        </>
      )}
      {kind === "fruit" && (
        <>
          <path
            d="M31 16C8 3 1 30 13 48Q23 63 32 55Q45 62 55 44C65 20 49 5 34 16"
            fill="#e9b34d"
            stroke="#9c6a25"
            strokeWidth="2"
          />
          <path
            d="M32 17Q30 5 37 2"
            fill="none"
            stroke="#6b5935"
            strokeWidth="4"
          />
          <path d="M35 9Q43-1 51 5Q46 15 35 9" fill="#4b8a70" />
          {damaged && (
            <>
              <ellipse cx="42" cy="37" rx="9" ry="11" fill="#9a774b" />
              <circle cx="40" cy="34" r="2" fill="#66583f" />
              <circle cx="45" cy="40" r="2" fill="#66583f" />
            </>
          )}
          <path
            d="M17 24Q13 30 17 35"
            stroke="#ffe0a3"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === "plant" && (
        <>
          <path d="M31 46V12" stroke="#38745b" strokeWidth="4" />
          <path
            d="M30 30Q4 26 9 9Q30 9 30 30M33 35Q59 26 56 12Q34 12 33 35M31 20Q21 6 32 0Q43 7 31 20"
            fill="#6da17b"
            stroke="#38745b"
            strokeWidth="1.5"
          />
          <path
            d="M13 42H51L46 62H18Z"
            fill="#ba8064"
            stroke="#885d4d"
            strokeWidth="2"
          />
          <rect x="10" y="40" width="44" height="7" rx="3" fill="#ce9879" />
        </>
      )}
    </g>
  );
}
