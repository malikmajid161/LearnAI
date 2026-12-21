import { useId } from "react";

/** Purpose-built vector props for the same classroom cast. */
export function SchoolObjectArt({
  kind,
}: {
  kind: "bottle" | "can" | "leaf" | "text" | "numbers";
}) {
  const id = useId();
  return (
    <svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient
          id={id}
          x1="25"
          y1="15"
          x2="125"
          y2="110"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#d9eee5" />
          <stop offset="1" stopColor="#abcfc2" />
        </linearGradient>
      </defs>
      <rect width="160" height="120" rx="18" fill={`url(#${id})`} />
      <circle cx="140" cy="12" r="36" fill="white" opacity=".25" />
      <ellipse cx="80" cy="103" rx="37" ry="5" fill="#1f504a" opacity=".12" />
      {kind === "bottle" ? (
        <g>
          <path
            d="M69 21h22v18l12 15v42a7 7 0 0 1-7 7H64a7 7 0 0 1-7-7V54l12-15z"
            fill="#489ba1"
          />
          <path d="M70 39h20l11 17H59z" fill="#75c6c0" />
          <rect x="67" y="17" width="26" height="10" rx="3" fill="#255f7e" />
          <rect x="58" y="64" width="44" height="25" rx="3" fill="#edf8e8" />
          <path
            d="M70 73h20M70 80h12"
            stroke="#64a794"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M65 54v40" stroke="#c5f5e5" strokeWidth="3" opacity=".6" />
        </g>
      ) : kind === "can" ? (
        <g>
          <rect x="49" y="30" width="62" height="68" rx="9" fill="#e7aa68" />
          <path d="M51 45h58v33H51z" fill="#6b91bd" />
          <ellipse cx="80" cy="31" rx="31" ry="8" fill="#dae2e6" />
          <ellipse
            cx="80"
            cy="31"
            rx="13"
            ry="3"
            stroke="#8b9dab"
            strokeWidth="3"
          />
          <path
            d="M56 90h48"
            stroke="#f9d4a2"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M59 49v26" stroke="#c3d6ed" strokeWidth="3" opacity=".7" />
        </g>
      ) : kind === "leaf" ? (
        <g>
          <path d="M42 94C29 46 65 13 121 22c2 52-28 86-79 72" fill="#5a9b70" />
          <path
            d="m40 100 61-58M62 79l-6-23M76 65l23 2M88 53l-4-17"
            stroke="#d2e5a4"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="81" cy="36" r="5" fill="#c4a361" />
          <circle cx="102" cy="57" r="7" fill="#c4a361" />
        </g>
      ) : kind === "text" ? (
        <g>
          <path d="M48 20h49l19 20v61H48z" fill="#fffdf5" />
          <path d="M97 20v22h19" fill="#d7e2de" />
          <path
            d="M61 52h41M61 64h31M61 76h38M61 88h22"
            stroke="#54799d"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g>
          <rect x="42" y="17" width="76" height="88" rx="11" fill="#fffdf5" />
          <rect x="53" y="28" width="54" height="20" rx="5" fill="#b4d5ce" />
          {[59, 77, 95].map((y, i) => (
            <g key={i}>
              <rect x="53" y={y} width="11" height="8" rx="2" fill="#7f9fba" />
              <rect x="74" y={y} width="11" height="8" rx="2" fill="#7f9fba" />
              <rect x="95" y={y} width="11" height="8" rx="2" fill="#d8ae69" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
