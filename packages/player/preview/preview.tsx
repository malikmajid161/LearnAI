// Preview implementation. Owner: Majid.
import { useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import {
  createPlayer,
  PlayerView,
  type Scene,
  type Strings,
} from "../src/index";
import scene from "../fixtures/demo-lesson/scene.json";
import strings from "../fixtures/demo-lesson/strings.json";
import { label, labels } from "./labels";
import {
  createPreviewStore,
  type PreviewStore,
  type StageState,
  type Character,
  type Prop,
} from "./store";

export interface PreviewClock {
  onFrame(callback: (deltaMs: number) => void): () => void;
}
const browserClock: PreviewClock = {
  onFrame(callback) {
    let previous: number | null = null,
      frame = 0,
      stopped = false;
    const next = (now: number) => {
      if (stopped) return;
      callback(previous === null ? 0 : now - previous);
      previous = now;
      frame = requestAnimationFrame(next);
    };
    frame = requestAnimationFrame(next);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
    };
  },
};

/* ── Gradient / filter defs ──────────────────────────────────────────────── */
function StageDefs() {
  return (
    <defs>
      {/* Background */}
      <linearGradient id="bgWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0d1829" />
        <stop offset="60%" stopColor="#112040" />
        <stop offset="100%" stopColor="#162b55" />
      </linearGradient>
      <linearGradient id="bgFloor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1a2744" />
        <stop offset="100%" stopColor="#0e1a30" />
      </linearGradient>
      <linearGradient id="chalkboard" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0f3028" />
        <stop offset="100%" stopColor="#082218" />
      </linearGradient>
      <linearGradient id="windowGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a8d8f0" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#6ab8e8" stopOpacity="0.5" />
      </linearGradient>
      <radialGradient id="windowGlow" cx="50%" cy="30%" r="60%">
        <stop offset="0%" stopColor="#c8e8ff" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#6ab8e8" stopOpacity="0.1" />
      </radialGradient>

      {/* Skin tones */}
      <radialGradient id="skinTeacher" cx="38%" cy="30%" r="55%">
        <stop offset="0%" stopColor="#f5c8a0" />
        <stop offset="60%" stopColor="#e8a87a" />
        <stop offset="100%" stopColor="#c97b4b" />
      </radialGradient>
      <radialGradient id="skinAli" cx="38%" cy="30%" r="55%">
        <stop offset="0%" stopColor="#f0bc88" />
        <stop offset="60%" stopColor="#d9975a" />
        <stop offset="100%" stopColor="#b87040" />
      </radialGradient>

      {/* Robo metal */}
      <linearGradient id="roboBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8fa8c8" />
        <stop offset="40%" stopColor="#5b7a9a" />
        <stop offset="100%" stopColor="#2a3e55" />
      </linearGradient>
      <linearGradient id="roboHead" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#a0bcd8" />
        <stop offset="50%" stopColor="#6888aa" />
        <stop offset="100%" stopColor="#344d66" />
      </linearGradient>
      <radialGradient id="roboEye" cx="35%" cy="30%" r="60%">
        <stop offset="0%" stopColor="#a0ffff" />
        <stop offset="50%" stopColor="#00cfcf" />
        <stop offset="100%" stopColor="#005f7f" />
      </radialGradient>
      <radialGradient id="roboScreen" cx="50%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#0f3f6f" />
        <stop offset="100%" stopColor="#020d1a" />
      </radialGradient>

      {/* Teacher jacket */}
      <linearGradient id="jacketTeacher" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2d4a8a" />
        <stop offset="50%" stopColor="#1e3270" />
        <stop offset="100%" stopColor="#122055" />
      </linearGradient>
      <linearGradient id="trouserTeacher" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#1a2d55" />
        <stop offset="100%" stopColor="#243a68" />
      </linearGradient>

      {/* Ali uniform */}
      <linearGradient id="shirtAli" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e8f0ff" />
        <stop offset="100%" stopColor="#c8d8f8" />
      </linearGradient>
      <linearGradient id="trouserAli" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2a3a60" />
        <stop offset="100%" stopColor="#1a2848" />
      </linearGradient>

      {/* Apple */}
      <radialGradient id="appleSkin" cx="30%" cy="25%" r="65%">
        <stop offset="0%" stopColor="#ff8c82" />
        <stop offset="50%" stopColor="#e82b35" />
        <stop offset="100%" stopColor="#8f0010" />
      </radialGradient>

      {/* USB */}
      <linearGradient id="usbGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#c0d0f0" />
        <stop offset="50%" stopColor="#8098d0" />
        <stop offset="100%" stopColor="#506090" />
      </linearGradient>

      {/* Filters */}
      <filter id="shadowDrop" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="2" dy="6" stdDeviation="4" floodColor="#000" floodOpacity="0.5" />
      </filter>
      <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="3" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="roboGlow" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="4" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="subShadow">
        <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.4" />
      </filter>
    </defs>
  );
}

/* ── Classroom background ────────────────────────────────────────────────── */
function ClassroomBackground() {
  return (
    <g data-layer="bg">
      {/* Back wall */}
      <rect width="1000" height="340" fill="url(#bgWall)" />

      {/* Ceiling light strip */}
      <rect x="300" y="0" width="400" height="6" rx="3" fill="#ffe5a0" opacity="0.4" />
      <ellipse cx="500" cy="12" rx="200" ry="30" fill="#ffe5a0" opacity="0.07" />

      {/* Chalkboard */}
      <rect x="140" y="40" width="440" height="200" rx="6" fill="url(#chalkboard)" filter="url(#shadowDrop)" />
      <rect x="150" y="50" width="420" height="180" rx="4" fill="#0d2a20" opacity="0.5" />
      {/* Chalk writing (decorative) */}
      <text x="210" y="130" fontSize="22" fontFamily="monospace" fill="#d8f0d0" opacity="0.5" fontWeight="400">
        {label("demo.chalk.eq")}
      </text>
      <line x1="175" y1="145" x2="535" y2="145" stroke="#c0e0b0" strokeWidth="1" opacity="0.25" />
      <text x="230" y="175" fontSize="14" fontFamily="monospace" fill="#a0d0a0" opacity="0.4">
        {label("demo.chalk.fn")}
      </text>
      {/* Chalk tray */}
      <rect x="140" y="240" width="440" height="10" rx="3" fill="#2a3a2a" />
      <rect x="145" y="241" width="30" height="6" rx="2" fill="#f0f0e0" opacity="0.7" />

      {/* Left window */}
      <rect x="30" y="55" width="88" height="150" rx="5" fill="url(#windowGrad)" filter="url(#shadowDrop)" />
      <rect x="30" y="55" width="88" height="150" rx="5" fill="url(#windowGlow)" />
      {/* window frame cross */}
      <line x1="74" y1="55" x2="74" y2="205" stroke="#fff" strokeWidth="2.5" opacity="0.3" />
      <line x1="30" y1="130" x2="118" y2="130" stroke="#fff" strokeWidth="2.5" opacity="0.3" />
      <rect x="30" y="55" width="88" height="150" rx="5" fill="none" stroke="#8bb8d8" strokeWidth="2.5" />
      {/* Light ray from window */}
      <polygon points="30,55 118,55 300,340 10,340" fill="rgba(180,220,255,0.025)" />

      {/* Right wall decoration */}
      <rect x="720" y="55" width="210" height="150" rx="6" fill="#112a44" opacity="0.5" />
      {/* AI concept map poster */}
      <text x="728" y="90" fontSize="12" fill="#60a0d0" opacity="0.8" fontWeight="700">{label("demo.board.heading")}</text>
      <line x1="740" y1="100" x2="905" y2="100" stroke="#30608a" strokeWidth="1" opacity="0.5" />
      <text x="740" y="118" fontSize="10" fill="#8cc0e0" opacity="0.6">{label("demo.board.line1")}</text>
      <text x="740" y="134" fontSize="10" fill="#8cc0e0" opacity="0.6">{label("demo.board.line2")}</text>
      <text x="740" y="150" fontSize="10" fill="#8cc0e0" opacity="0.6">{label("demo.board.line3")}</text>
      <text x="740" y="166" fontSize="10" fill="#8cc0e0" opacity="0.6">{label("demo.board.line4")}</text>
      <rect x="720" y="55" width="210" height="150" rx="6" fill="none" stroke="#304060" strokeWidth="1.5" />

      {/* Floor */}
      <rect x="0" y="340" width="1000" height="140" fill="url(#bgFloor)" />

      {/* Floor perspective grid */}
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={`fh${i}`}
          x1="0" y1={340 + i * 28}
          x2="1000" y2={340 + i * 28}
          stroke="rgba(100,140,200,0.08)"
          strokeWidth="1"
        />
      ))}
      {[-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const topX = 500 + i * 50;
        return (
          <line
            key={`fv${i}`}
            x1={topX} y1="340"
            x2={500 + i * 160} y2="480"
            stroke="rgba(100,140,200,0.07)"
            strokeWidth="1"
          />
        );
      })}
      {/* Floor baseboard */}
      <rect x="0" y="336" width="1000" height="8" fill="#243550" />

      {/* Teacher's desk (front) */}
      <rect x="380" y="310" width="260" height="38" rx="6" fill="#1e3060" filter="url(#shadowDrop)" />
      <rect x="380" y="316" width="260" height="10" rx="3" fill="#2a4280" />
      {/* desk legs */}
      <rect x="393" y="348" width="10" height="28" rx="3" fill="#162244" />
      <rect x="627" y="348" width="10" height="28" rx="3" fill="#162244" />
    </g>
  );
}

/* ── Teacher character ───────────────────────────────────────────────────── */
function TeacherChar({ move }: { move: string }) {
  const armL = move === "reach" || move === "pick_up"
    ? "M-24,10 L-70,-20"
    : move === "react"
    ? "M-24,10 L-55,-30"
    : "M-24,10 L-44,55";
  const armR = move === "reach" || move === "pick_up"
    ? "M24,10 L72,-15"
    : move === "react"
    ? "M24,10 L58,-25"
    : "M24,10 L44,55";
  return (
    <g data-rig="teacher" filter="url(#shadowDrop)">
      {/* shadow on floor */}
      <ellipse cy="140" rx="38" ry="7" fill="#000" opacity="0.3" />
      {/* left shoe */}
      <ellipse cx="-14" cy="130" rx="17" ry="9" fill="#1a1a2e" />
      <ellipse cx="-14" cy="128" rx="13" ry="6" fill="#2a2a3e" />
      {/* right shoe */}
      <ellipse cx="14" cy="130" rx="17" ry="9" fill="#1a1a2e" />
      <ellipse cx="14" cy="128" rx="13" ry="6" fill="#2a2a3e" />
      {/* left trouser */}
      <rect x="-28" y="72" width="22" height="62" rx="8" fill="url(#trouserTeacher)" />
      {/* right trouser */}
      <rect x="6" y="72" width="22" height="62" rx="8" fill="url(#trouserTeacher)" />
      {/* body / jacket */}
      <g data-layer="body">
        <path
          d="M-40,-30 L-42,74 L42,74 L40,-30 C30,-36 -30,-36 -40,-30 Z"
          fill="url(#jacketTeacher)"
        />
        {/* white shirt visible */}
        <rect x="-10" y="-28" width="20" height="90" rx="4" fill="#e8eeff" opacity="0.9" />
        {/* tie */}
        <polygon points="0,-24 -7,-10 0,50 7,-10" fill="#F59E0B" opacity="0.9" />
        <polygon points="0,-24 -5,-14 5,-14" fill="#d4820a" />
        {/* jacket lapels */}
        <path d="M-10,-28 L-40,-10 L-24,-28 Z" fill="#1e3270" />
        <path d="M10,-28 L40,-10 L24,-28 Z" fill="#1e3270" />
        {/* left arm */}
        <path d={armL} stroke="url(#jacketTeacher)" strokeWidth="18" strokeLinecap="round" fill="none" />
        <path d={armL} stroke="#1e3270" strokeWidth="10" strokeLinecap="round" fill="none" />
        {/* right arm */}
        <path d={armR} stroke="url(#jacketTeacher)" strokeWidth="18" strokeLinecap="round" fill="none" />
        <path d={armR} stroke="#1e3270" strokeWidth="10" strokeLinecap="round" fill="none" />
        {/* left hand */}
        <ellipse
          cx={move === "reach" ? -70 : move === "react" ? -55 : -44}
          cy={move === "reach" ? -20 : move === "react" ? -30 : 55}
          rx="9" ry="10" fill="url(#skinTeacher)"
        />
        {/* right hand */}
        <ellipse
          cx={move === "reach" ? 72 : move === "react" ? 58 : 44}
          cy={move === "reach" ? -15 : move === "react" ? -25 : 55}
          rx="9" ry="10" fill="url(#skinTeacher)"
        />
      </g>
      {/* neck */}
      <rect x="-9" y="-52" width="18" height="26" rx="6" fill="url(#skinTeacher)" />
      {/* head */}
      <ellipse cx="0" cy="-72" rx="30" ry="34" fill="url(#skinTeacher)" />
      {/* hair */}
      <ellipse cx="0" cy="-96" rx="28" ry="16" fill="#1a0f08" />
      <ellipse cx="0" cy="-88" rx="30" ry="10" fill="#2a1510" />
      {/* ear left */}
      <ellipse cx="-28" cy="-71" rx="6" ry="9" fill="#d4904a" />
      <ellipse cx="-27" cy="-71" rx="3" ry="5" fill="#b87040" />
      {/* ear right */}
      <ellipse cx="28" cy="-71" rx="6" ry="9" fill="#d4904a" />
      <ellipse cx="27" cy="-71" rx="3" ry="5" fill="#b87040" />
      {/* eyebrows */}
      <path d="M-15,-82 Q-10,-87 -5,-82" stroke="#1a0f08" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M5,-82 Q10,-87 15,-82" stroke="#1a0f08" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* eyes */}
      <ellipse cx="-10" cy="-74" rx="6" ry="7" fill="#fff" />
      <ellipse cx="-10" cy="-74" rx="4" ry="4.5" fill="#3a2010" />
      <ellipse cx="-9" cy="-75" rx="1.5" ry="1.5" fill="#fff" opacity="0.9" />
      <ellipse cx="10" cy="-74" rx="6" ry="7" fill="#fff" />
      <ellipse cx="10" cy="-74" rx="4" ry="4.5" fill="#3a2010" />
      <ellipse cx="11" cy="-75" rx="1.5" ry="1.5" fill="#fff" opacity="0.9" />
      {/* nose */}
      <path d="M0,-68 Q2,-62 0,-58 Q-3,-56 -5,-58" stroke="#c07040" strokeWidth="1.5" fill="none" />
      {/* mouth */}
      <path
        d={move === "react" || move === "reach" ? "M-9,-50 Q0,-44 9,-50" : "M-8,-50 Q0,-54 8,-50"}
        stroke="#8b4a28"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      {/* name tag */}
      <rect x="-38" y="-112" width="76" height="20" rx="10" fill="rgba(245,158,11,0.15)" stroke="rgba(245,158,11,0.4)" strokeWidth="1" />
      <text textAnchor="middle" y="-97" fontSize="11" fill="#F59E0B" fontWeight="700" fontFamily="system-ui">
        {label("demo.character.teacher")}
      </text>
    </g>
  );
}

/* ── Ali (student) character ─────────────────────────────────────────────── */
function AliChar({ move }: { move: string }) {
  const armL = move === "reach" || move === "pick_up"
    ? "M-20,8 L-62,-18"
    : move === "react"
    ? "M-20,8 L-48,-28"
    : "M-20,8 L-38,50";
  const armR = move === "reach" || move === "pick_up"
    ? "M20,8 L64,-14"
    : move === "react"
    ? "M20,8 L50,-24"
    : "M20,8 L38,50";
  return (
    <g data-rig="student" filter="url(#shadowDrop)">
      <ellipse cy="122" rx="34" ry="6" fill="#000" opacity="0.25" />
      {/* backpack */}
      <rect x="-18" y="-40" width="22" height="55" rx="8" fill="#e05020" opacity="0.85" transform="translate(-22,0)" />
      <rect x="-10" y="-28" width="12" height="30" rx="5" fill="#c04010" opacity="0.7" transform="translate(-22,0)" />
      {/* shoes */}
      <ellipse cx="-13" cy="115" rx="15" ry="8" fill="#222" />
      <ellipse cx="13" cy="115" rx="15" ry="8" fill="#222" />
      {/* trousers */}
      <rect x="-24" y="62" width="20" height="56" rx="7" fill="url(#trouserAli)" />
      <rect x="4" y="62" width="20" height="56" rx="7" fill="url(#trouserAli)" />
      {/* body / shirt */}
      <g data-layer="body">
        <path
          d="M-34,-28 L-36,66 L36,66 L34,-28 C26,-33 -26,-33 -34,-28 Z"
          fill="url(#shirtAli)"
        />
        {/* collar */}
        <path d="M-10,-26 L0,-14 L10,-26" stroke="#a0b0d8" strokeWidth="2" fill="none" />
        {/* left arm */}
        <path d={armL} stroke="#c8d8f0" strokeWidth="15" strokeLinecap="round" fill="none" />
        <path d={armL} stroke="#b0c0e0" strokeWidth="8" strokeLinecap="round" fill="none" />
        {/* right arm */}
        <path d={armR} stroke="#c8d8f0" strokeWidth="15" strokeLinecap="round" fill="none" />
        <path d={armR} stroke="#b0c0e0" strokeWidth="8" strokeLinecap="round" fill="none" />
        {/* hands */}
        <ellipse
          cx={move === "reach" ? -62 : move === "react" ? -48 : -38}
          cy={move === "reach" ? -18 : move === "react" ? -28 : 50}
          rx="8" ry="9" fill="url(#skinAli)"
        />
        <ellipse
          cx={move === "reach" ? 64 : move === "react" ? 50 : 38}
          cy={move === "reach" ? -14 : move === "react" ? -24 : 50}
          rx="8" ry="9" fill="url(#skinAli)"
        />
      </g>
      {/* neck */}
      <rect x="-8" y="-46" width="16" height="22" rx="5" fill="url(#skinAli)" />
      {/* head */}
      <ellipse cx="0" cy="-63" rx="27" ry="30" fill="url(#skinAli)" />
      {/* hair – messy school kid style */}
      <ellipse cx="0" cy="-86" rx="26" ry="14" fill="#0f0808" />
      <path d="M-24,-76 Q-28,-96 -16,-96 Q-10,-88 0,-92 Q10,-96 20,-88 Q26,-84 22,-76"
        fill="#180e0a" />
      {/* ears */}
      <ellipse cx="-26" cy="-62" rx="5" ry="8" fill="#c0804a" />
      <ellipse cx="26" cy="-62" rx="5" ry="8" fill="#c0804a" />
      {/* eyebrows – arched and expressive */}
      <path d="M-13,-74 Q-8,-79 -3,-74" stroke="#0f0808" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M3,-74 Q8,-79 13,-74" stroke="#0f0808" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* eyes – wider, more expressive */}
      <ellipse cx="-8" cy="-66" rx="6" ry="7" fill="#fff" />
      <ellipse cx="-8" cy="-66" rx="4" ry="4.5" fill="#2a1808" />
      <ellipse cx="-7" cy="-67" rx="1.5" ry="1.5" fill="#fff" opacity="0.9" />
      <ellipse cx="8" cy="-66" rx="6" ry="7" fill="#fff" />
      <ellipse cx="8" cy="-66" rx="4" ry="4.5" fill="#2a1808" />
      <ellipse cx="9" cy="-67" rx="1.5" ry="1.5" fill="#fff" opacity="0.9" />
      {/* nose */}
      <circle cx="0" cy="-58" r="3" fill="#b07040" opacity="0.5" />
      {/* mouth – big smile */}
      <path
        d={move === "react" ? "M-10,-50 Q0,-42 10,-50" : "M-8,-50 Q0,-44 8,-50"}
        stroke="#8b4028"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* name tag */}
      <rect x="-34" y="-104" width="68" height="20" rx="10" fill="rgba(6,182,212,0.15)" stroke="rgba(6,182,212,0.4)" strokeWidth="1" />
      <text textAnchor="middle" y="-89" fontSize="11" fill="#06B6D4" fontWeight="700" fontFamily="system-ui">
        {label("demo.character.ali")}
      </text>
    </g>
  );
}

/* ── Robo character ──────────────────────────────────────────────────────── */
function RoboChar({ move }: { move: string }) {
  const armL = move === "reach" || move === "pick_up"
    ? "M-30,8 L-78,-20"
    : move === "react"
    ? "M-30,8 L-62,-28"
    : "M-30,8 L-48,52";
  const armR = move === "reach" || move === "pick_up"
    ? "M30,8 L80,-16"
    : move === "react"
    ? "M30,8 L64,-24"
    : "M30,8 L48,52";
  const eyeSquint = move === "listen" ? 0.5 : 1;
  return (
    <g data-rig="robo" filter="url(#shadowDrop)">
      <ellipse cy="148" rx="42" ry="8" fill="#000" opacity="0.3" />
      {/* feet / wheel base */}
      <rect x="-26" y="128" width="20" height="20" rx="5" fill="#304060" />
      <rect x="6" y="128" width="20" height="20" rx="5" fill="#304060" />
      <ellipse cx="-16" cy="148" rx="16" ry="8" fill="#2a3850" />
      <ellipse cx="16" cy="148" rx="16" ry="8" fill="#2a3850" />
      {/* lower legs */}
      <rect x="-24" y="68" width="20" height="64" rx="6" fill="#3a5075" />
      <rect x="4" y="68" width="20" height="64" rx="6" fill="#3a5075" />
      {/* knee joints */}
      <circle cx="-14" cy="96" r="8" fill="#2a4068" />
      <circle cx="14" cy="96" r="8" fill="#2a4068" />
      {/* torso */}
      <g data-layer="body">
        <rect x="-36" y="-30" width="72" height="102" rx="12" fill="url(#roboBody)" />
        {/* chest panel / screen */}
        <rect x="-22" y="-16" width="44" height="38" rx="6" fill="url(#roboScreen)" />
        <rect x="-22" y="-16" width="44" height="38" rx="6" fill="none" stroke="#06B6D4" strokeWidth="1.5" opacity="0.7" />
        {/* screen readout */}
        <text x="0" y="-2" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#00cfcf" opacity="0.9">{label("demo.robo.screen1")}</text>
        <text x="0" y="10" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#00a0a0" opacity="0.7">{label("demo.robo.screen2")}</text>
        <text x="0" y="20" textAnchor="middle" fontSize="6" fontFamily="monospace" fill="#008080" opacity="0.6">{label("demo.robo.screen3")}</text>
        {/* body rivets */}
        <circle cx="-28" cy="62" r="3" fill="#2a4068" />
        <circle cx="28" cy="62" r="3" fill="#2a4068" />
        {/* arm joints */}
        <circle cx="-36" cy="-10" r="10" fill="#2a4068" />
        <circle cx="36" cy="-10" r="10" fill="#2a4068" />
        {/* left arm */}
        <path d={armL} stroke="#3a5878" strokeWidth="20" strokeLinecap="round" fill="none" />
        <path d={armL} stroke="#2a4870" strokeWidth="12" strokeLinecap="round" fill="none" />
        {/* right arm */}
        <path d={armR} stroke="#3a5878" strokeWidth="20" strokeLinecap="round" fill="none" />
        <path d={armR} stroke="#2a4870" strokeWidth="12" strokeLinecap="round" fill="none" />
        {/* left gripper */}
        <circle
          cx={move === "reach" ? -78 : move === "react" ? -62 : -48}
          cy={move === "reach" ? -20 : move === "react" ? -28 : 52}
          r="11" fill="#304060" stroke="#06B6D4" strokeWidth="1.5"
        />
        {/* right gripper */}
        <circle
          cx={move === "reach" ? 80 : move === "react" ? 64 : 48}
          cy={move === "reach" ? -16 : move === "react" ? -24 : 52}
          r="11" fill="#304060" stroke="#06B6D4" strokeWidth="1.5"
        />
      </g>
      {/* neck */}
      <rect x="-8" y="-52" width="16" height="26" rx="4" fill="#3a5075" />
      {/* head */}
      <rect x="-34" y="-110" width="68" height="62" rx="14" fill="url(#roboHead)" />
      {/* head shine */}
      <ellipse cx="0" cy="-97" rx="24" ry="8" fill="#c0d8f0" opacity="0.15" />
      {/* antenna */}
      <rect x="-3" y="-126" width="6" height="20" rx="3" fill="#405878" />
      <circle cx="0" cy="-130" r="6" fill="#06B6D4" filter="url(#roboGlow)" />
      <circle cx="0" cy="-130" r="3" fill="#a0ffff" />
      {/* eye sockets */}
      <ellipse cx="-13" cy="-83" rx="11" ry="11" fill="#1a2a40" />
      <ellipse cx="13" cy="-83" rx="11" ry="11" fill="#1a2a40" />
      {/* eyes with glow */}
      <ellipse
        data-layer="eye-l"
        cx="-13" cy="-83" rx="8" ry={8 * eyeSquint}
        fill="url(#roboEye)"
        filter="url(#roboGlow)"
      />
      <ellipse
        data-layer="eye-r"
        cx="13" cy="-83" rx="8" ry={8 * eyeSquint}
        fill="url(#roboEye)"
        filter="url(#roboGlow)"
      />
      {/* eye pupils */}
      <circle cx="-13" cy="-83" r="3.5" fill="#003a50" />
      <circle cx="-11" cy="-85" r="1.5" fill="#a0ffff" opacity="0.9" />
      <circle cx="13" cy="-83" r="3.5" fill="#003a50" />
      <circle cx="15" cy="-85" r="1.5" fill="#a0ffff" opacity="0.9" />
      {/* mouth / speaker grille */}
      <rect x="-16" y="-68" width="32" height="10" rx="5" fill="#1a2a40" />
      {[-10,-4,2,8].map((x) => (
        <line key={x} x1={x} y1="-67" x2={x} y2="-59" stroke="#06B6D4" strokeWidth="1.5" opacity="0.6" />
      ))}
      {/* name tag */}
      <rect x="-34" y="-150" width="68" height="20" rx="10" fill="rgba(139,92,246,0.2)" stroke="rgba(139,92,246,0.5)" strokeWidth="1" />
      <text textAnchor="middle" y="-135" fontSize="11" fill="#8B5CF6" fontWeight="700" fontFamily="system-ui">
        {label("demo.character.robo")}
      </text>
    </g>
  );
}

/* ── Object props ────────────────────────────────────────────────────────── */
function AppleProp({ acted }: { acted: boolean }) {
  return (
    <g filter={acted ? "url(#glow)" : undefined}>
      {acted && <circle r="38" fill="#F59E0B" opacity="0.15" />}
      {/* apple body */}
      <ellipse rx="22" ry="24" fill="url(#appleSkin)" />
      {/* apple shine */}
      <ellipse cx="-7" cy="-10" rx="7" ry="9" fill="#ffb0aa" opacity="0.4" />
      {/* stem */}
      <path d="M0,-22 Q4,-34 12,-30" stroke="#4a2a08" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* leaf */}
      <path d="M4,-30 Q16,-36 14,-24 Q4,-26 4,-30 Z" fill="#28a040" />
    </g>
  );
}

function UsbProp({ acted }: { acted: boolean }) {
  return (
    <g filter={acted ? "url(#glow)" : undefined}>
      {acted && <circle r="40" fill="#06B6D4" opacity="0.15" />}
      {/* USB body */}
      <rect x="-16" y="-28" width="32" height="52" rx="5" fill="url(#usbGrad)" />
      {/* connector */}
      <rect x="-10" y="-38" width="20" height="14" rx="3" fill="#8098c8" />
      <rect x="-6" y="-36" width="12" height="10" rx="2" fill="#c0d0e8" opacity="0.7" />
      {/* logo on body */}
      <text textAnchor="middle" y="8" fontSize="9" fontFamily="system-ui" fill="#304070" fontWeight="700">{label("demo.usb.label")}</text>
      {/* LED indicator */}
      <circle cx="0" cy="18" r="4" fill={acted ? "#06B6D4" : "#304070"} opacity={acted ? 1 : 0.5} />
      {acted && <circle cx="0" cy="18" r="4" fill="#06B6D4" filter="url(#roboGlow)" />}
    </g>
  );
}

function ObjectProp({ prop }: { prop: Prop }) {
  if (prop.asset === "usb_drive") return <UsbProp acted={prop.acted} />;
  return <AppleProp acted={prop.acted} />;
}

/* ── Main Stage ──────────────────────────────────────────────────────────── */
function Stage({ state }: { state: StageState }) {
  return (
    <svg viewBox="0 0 1000 480" role="img" aria-label={labels["demo.stage"]} style={{ display: "block" }}>
      <StageDefs />
      <ClassroomBackground />

      {/* Characters */}
      {state.characters.map((c: Character) => (
        <g
          key={c.id}
          data-character={c.id}
          data-move={c.move}
          transform={`translate(${c.at.x * 10}, ${c.at.y * 4.8})`}
          style={{ transition: "transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
        >
          {c.rig === "robo" && <RoboChar move={c.move} />}
          {c.rig === "teacher" && <TeacherChar move={c.move} />}
          {c.rig === "student" && <AliChar move={c.move} />}
        </g>
      ))}

      {/* Props */}
      {state.objects.map((o: Prop) => (
        <g
          key={o.id}
          data-object={o.id}
          data-acted={String(o.acted)}
          transform={`translate(${o.at.x * 10}, ${o.at.y * 4.8 - 12})`}
          style={{ transition: "transform 0.4s ease" }}
        >
          <ObjectProp prop={o} />
          <text textAnchor="middle" y="-52" fontSize="10" fontFamily="system-ui" fill="rgba(200,220,255,0.6)" fontWeight="600">
            {label(`demo.object.${o.id}`)}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ── Preview wrapper ─────────────────────────────────────────────────────── */
function Preview({
  store,
  player,
}: {
  store: PreviewStore;
  player: ReturnType<typeof createPlayer>;
}) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const choose = (choice: string) => {
    player.performAction(
      choice === "a" ? "apple" : "student",
      choice === "a" ? "highlight" : "react",
    );
    store.select(choice);
  };
  return (
    <main className="preview-shell">
      <header className="preview-header">
        <a className="brand" href="#root">
          {labels["preview.brand"]}
        </a>
        <span className="preview-badge">{labels["preview.badge"]}</span>
      </header>
      <div className="preview-heading">
        <div>
          <p className="eyebrow">{labels["preview.eyebrow"]}</p>
          <h1>{labels["preview.title"]}</h1>
          <p className="intro">{labels["preview.description"]}</p>
        </div>
        <span className="audio-badge">{labels["preview.audio"]}</span>
      </div>
      <PlayerView
        player={player}
        labels={labels}
        stage={<Stage state={state.stage} />}
        activity={
          state.widget && (
            <div className="demo-choice">
              <p>{labels["demo.question"]}</p>
              <div>
                {(["a", "b"] as const).map((choice) => (
                  <button
                    type="button"
                    key={choice}
                    data-demo-choice={choice}
                    aria-pressed={state.selected === choice}
                    disabled={state.selected !== null}
                    onClick={() => choose(choice)}
                  >
                    {labels[`demo.choice.${choice}`]}
                  </button>
                ))}
              </div>
            </div>
          )
        }
        onHint={() => store.showHint()}
      />
      {state.hint && (
        <p className="preview-note" role="status">
          {labels["demo.hint"]}
        </p>
      )}
      <p className="preview-note">{labels["preview.note"]}</p>
      <h2 className="inside-title">{labels["preview.inside"]}</h2>
      <section className="debug-panels">
        <article>
          <h3>
            {labels["panel.events"]}
            <span>{state.events.length}</span>
          </h3>
          <pre data-panel="events">
            {state.events
              .map((e) => `${e.type} ${JSON.stringify(e.data)}`)
              .join("\n")}
          </pre>
        </article>
        <article>
          <h3>{labels["panel.context"]}</h3>
          <pre data-panel="context">
            {JSON.stringify(state.context, null, 2)}
          </pre>
        </article>
        <article>
          <h3>
            {labels["panel.defects"]}
            <span>{state.defects.length}</span>
          </h3>
          <pre data-panel="defects">
            {state.defects.map((d) => `${d.code} ${d.beatId ?? ""}`).join("\n")}
          </pre>
        </article>
      </section>
    </main>
  );
}

export function mountPreview(
  container: HTMLElement,
  options: { clock?: PreviewClock } = {},
) {
  const store = createPreviewStore();
  let counter = 0,
    destroyed = false;
  const player = createPlayer({
    scene: scene as Scene,
    strings: strings as Strings,
    lang: "en",
    stage: store.stage,
    widgets: store.widgets,
    audio: {
      play() {},
      pause() {},
      resume() {},
      stop() {},
      setRate() {},
      durationMs: () => null,
    },
    progress: { emit: store.emit },
    context: { publish: store.publish },
    log: store.log,
    identity: {
      studentId: "local-preview",
      pcId: "preview-pc",
      newId: () =>
        `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`,
      now: () => "2026-11-21T00:00:00Z",
    },
  });
  const root = createRoot(container);
  player.start();
  root.render(<Preview store={store} player={player} />);
  const stop = (options.clock ?? browserClock).onFrame((ms) => player.tick(ms));
  return {
    player,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stop();
      player.destroy();
      root.unmount();
    },
  };
}
