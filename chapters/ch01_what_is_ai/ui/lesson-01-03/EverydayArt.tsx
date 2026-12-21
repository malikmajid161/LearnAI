import type { Topic } from "./recommendation";
import { useId } from "react";

/** Original code-native illustrations, shared between the phone and its cards. */
export function TopicArt({
  kind,
}: {
  kind: Topic | "voice" | "photo" | "spark";
}) {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="160"
          y2="120"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            stopColor={
              kind === "art"
                ? "#fce5cb"
                : kind === "sport"
                  ? "#d0eee1"
                  : "#dce8ff"
            }
          />
          <stop
            offset="1"
            stopColor={
              kind === "art"
                ? "#f7c9bd"
                : kind === "sport"
                  ? "#8ac8ba"
                  : "#b1c8f8"
            }
          />
        </linearGradient>
      </defs>
      <rect width="160" height="120" rx="18" fill={`url(#${gradientId})`} />
      <circle cx="135" cy="17" r="32" fill="#fff" opacity=".23" />
      <ellipse cx="80" cy="103" rx="43" ry="6" fill="#173965" opacity=".12" />
      {kind === "sport" ? (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="m57 81 44-53" stroke="#956b43" strokeWidth="22" />
          <path d="m57 81 44-53" stroke="#eecb91" strokeWidth="17" />
          <path d="m44 97 13-16" stroke="#245c83" strokeWidth="9" />
          <circle cx="110" cy="83" r="15" fill="#d87158" />
          <path
            d="m104 70 12 26M99 73l12 25"
            stroke="#fff4df"
            strokeWidth="1.7"
            strokeDasharray="2 3"
          />
        </g>
      ) : kind === "science" ? (
        <g>
          <circle cx="81" cy="58" r="29" fill="#e9ac69" />
          <path
            d="M57 47c17-9 33-7 46 2M56 64c17-7 35-5 49 3"
            stroke="#f8d69a"
            strokeWidth="6"
          />
          <ellipse
            cx="80"
            cy="62"
            rx="57"
            ry="12"
            transform="rotate(-25 80 62)"
            stroke="#6a79be"
            strokeWidth="8"
          />
          <path
            d="m31 27 2-7 2 7 7 2-7 2-2 7-2-7-7-2zM125 82l2-5 2 5 5 2-5 2-2 5-2-5-5-2z"
            fill="#fff"
          />
        </g>
      ) : kind === "art" ? (
        <g>
          <path
            d="M80 24c-26 0-47 17-47 41 0 23 22 35 44 32 21-3 9-16 21-20 14-4 30 5 29-14-1-24-25-39-47-39"
            fill="#fff7e8"
          />
          <circle cx="54" cy="58" r="8" fill="#df7a61" />
          <circle cx="70" cy="41" r="8" fill="#e8b54d" />
          <circle cx="94" cy="42" r="8" fill="#6a9c8e" />
          <circle cx="110" cy="60" r="8" fill="#6d96cc" />
          <path
            d="m73 91 31-46"
            stroke="#486180"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path d="m70 88-7 14 14-9" fill="#245c83" />
        </g>
      ) : kind === "voice" ? (
        <g stroke="#346c9f" strokeWidth="5" strokeLinecap="round">
          <rect x="66" y="25" width="28" height="48" rx="14" fill="#fff" />
          <path d="M55 60v5a25 25 0 0 0 50 0v-5M80 90v12M66 102h28M37 48v22M23 55v8M123 48v22M137 55v8" />
        </g>
      ) : kind === "photo" ? (
        <g>
          <rect
            x="37"
            y="24"
            width="87"
            height="72"
            rx="10"
            fill="#fff"
            transform="rotate(-7 80 60)"
          />
          <path d="m48 82 22-28 14 15 13-20 17 29z" fill="#5c9a8d" />
          <circle cx="64" cy="42" r="9" fill="#efc16e" />
          <circle cx="111" cy="80" r="19" fill="#346c9f" />
          <path
            d="m124 94 13 13"
            stroke="#346c9f"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="111" cy="80" r="11" stroke="white" strokeWidth="3" />
        </g>
      ) : (
        <g fill="#fff">
          <path d="m80 22 10 27 29 11-29 11-10 27-10-27-29-11 29-11z" />
          <path d="m124 24 3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
        </g>
      )}
    </svg>
  );
}
