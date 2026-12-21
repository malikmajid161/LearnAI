// Temporary Lesson 1.1 v2 layout; not a replacement for the reviewed lesson. Owner: Majid.
import { useEffect, useState } from "react";
import { DiscoveryRoom, ObjectArt } from "@learnai/stage/classroom";
import { predict, type Example } from "@learnai/widgets-sim/recognizer";
import { BrandLogo } from "../../../BrandLogo";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../../InterfaceLanguage";
import copy from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/preview.json";
import "./lesson-preview.css";
type Key = keyof typeof copy;
export function LessonOnePreview() {
  const { language } = useInterfaceLanguage(),
    tx = (key: Key) => copy[key][language];
  const [step, setStep] = useState(0),
    [playing, setPlaying] = useState(false),
    [clock, setClock] = useState(0),
    [mode, setMode] = useState("watch");
  const [compact, setCompact] = useState(false),
    [wrong, setWrong] = useState(false),
    [order, setOrder] = useState([1, 0, 3, 2]),
    [checked, setChecked] = useState(false),
    [drag, setDrag] = useState<number | null>(null);
  const duration = 10000;
  useEffect(() => {
    if (!playing || mode !== "watch") return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now(),
        delta = now - last;
      last = now;
      setClock((c) => Math.min(duration, c + delta));
    }, 32);
    return () => clearInterval(timer);
  }, [playing, mode]);
  useEffect(() => {
    if (clock < duration) return;
    if (step < 7) {
      setStep((s) => s + 1);
      setClock(0);
    } else setPlaying(false);
  }, [clock, step]);
  const select = (n: number) => {
    setStep(n);
    setClock(0);
  };
  const examples: Example[] = [
    { id: "long", features: [0.88, 0.94], label: "usb" },
    ...(compact
      ? [
          {
            id: "compact",
            features: [0.46, 0.86] as const,
            label: wrong ? ("mouse" as const) : ("usb" as const),
          },
        ]
      : []),
  ];
  const result = predict(examples, [0.46, 0.86]);
  const swap = (from: number, to: number) => {
    if (to < 0 || to >= 4) return;
    setOrder((old) => {
      const next = [...old];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setChecked(false);
  };
  return (
    <div className="l11-preview" dir={language === "ur" ? "rtl" : "ltr"}>
      <header className="pv-header">
        <BrandLogo />
        <a href="#/home">{tx("home")}</a>
        <span className="pv-badge">{tx("preview")}</span>
        <InterfaceLanguageSwitch />
      </header>
      <main>
        <div className="pv-title">
          <div>
            <p>{tx("chapter")}</p>
            <h1>{tx("title")}</h1>
          </div>
          <span>{tx("subtitle")}</span>
        </div>
        <nav className="pv-tabs" aria-label={tx("title")}>
          {(["watch", "try", "quiz"] as const).map((tab) => (
            <button
              key={tab}
              aria-pressed={mode === tab}
              onClick={() => {
                setMode(tab);
                setPlaying(false);
              }}
            >
              {tx(tab)}
            </button>
          ))}
        </nav>
        <div className="pv-grid">
          <section className="pv-main">
            {mode !== "quiz" ? (
              <>
                <div className="pv-stage-heading">
                  <span>{String(step + 1).padStart(2, "0")} / 08</span>
                  <strong>{tx(`step${step}` as Key)}</strong>
                  <span className="pv-dot" />
                </div>
                <DiscoveryRoom
                  progress={clock / duration}
                  focus={
                    step < 3 ? "teacher" : step === 3 ? "student" : "robot"
                  }
                  showRobot={step >= 4 || mode === "try"}
                  labels={{
                    teacher: tx("teacher"),
                    student: tx("student"),
                    robot: tx("robot"),
                    usb: tx("usb"),
                  }}
                />
                <div className="pv-caption">
                  <span>
                    {tx(
                      step === 3 ? "student" : step >= 4 ? "robot" : "teacher",
                    )}
                  </span>
                  <p>{tx(`caption${step}` as Key)}</p>
                </div>
                {mode === "watch" ? (
                  <div className="pv-playback">
                    <input
                      aria-label={tx("watch")}
                      type="range"
                      min="0"
                      max={duration}
                      value={clock}
                      onChange={(e) => setClock(+e.target.value)}
                    />
                    <div>
                      <button disabled={!step} onClick={() => select(step - 1)}>
                        ← {tx("previous")}
                      </button>
                      <button
                        className="pv-primary"
                        onClick={() => {
                          if (clock === duration) {
                            select(0);
                          }
                          setPlaying(!playing);
                        }}
                      >
                        {playing ? "Ⅱ" : "▶"} {tx(playing ? "pause" : "play")}
                      </button>
                      <button
                        disabled={step === 7}
                        onClick={() => select(step + 1)}
                      >
                        {tx("next")} →
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pv-experiment">
                    <h2>{tx("question")}</h2>
                    <div className="pv-experiment-actions">
                      <button
                        className="pv-primary"
                        onClick={() => {
                          setCompact(true);
                          setStep(5);
                          setClock(6500);
                        }}
                      >
                        {tx("add")}
                      </button>
                      <label>
                        <input
                          type="checkbox"
                          checked={wrong}
                          disabled={!compact}
                          onChange={(e) => {
                            setWrong(e.target.checked);
                            setStep(6);
                          }}
                        />
                        {tx("wrong")}
                      </label>
                      <button
                        onClick={() => {
                          setCompact(false);
                          setWrong(false);
                        }}
                      >
                        {tx("reset")}
                      </button>
                    </div>
                    <div className="pv-result" role="status">
                      <span>{tx("result")}</span>
                      <strong>{tx(result.label)}</strong>
                    </div>
                    <p className="pv-limit">{tx("limits")}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="pv-quiz">
                <span className="pv-badge">{tx("preview")}</span>
                <h2>{tx("quizTitle")}</h2>
                <p>{tx("quizHelp")}</p>
                <ol>
                  {order.map((item, i) => (
                    <li
                      key={item}
                      draggable
                      onDragStart={() => setDrag(i)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (drag !== null) swap(drag, i);
                        setDrag(null);
                      }}
                    >
                      <span className="pv-grip">⠿</span>
                      <b>{i + 1}</b>
                      <span>{tx(`task${item + 1}` as Key)}</span>
                      <button
                        disabled={!i}
                        aria-label={tx("up")}
                        onClick={() => swap(i, i - 1)}
                      >
                        ↑
                      </button>
                      <button
                        disabled={i === 3}
                        aria-label={tx("down")}
                        onClick={() => swap(i, i + 1)}
                      >
                        ↓
                      </button>
                    </li>
                  ))}
                </ol>
                <button className="pv-primary" onClick={() => setChecked(true)}>
                  {tx("check")}
                </button>
                {checked && (
                  <p className="pv-feedback" role="status">
                    {tx(order.every((n, i) => n === i) ? "correct" : "again")}
                  </p>
                )}
              </div>
            )}
          </section>
          <aside className="pv-sidebar">
            <div className="pv-concept">
              <span>{tx("key")}</span>
              <h2>{tx("idea")}</h2>
              <svg viewBox="0 0 130 60" aria-hidden="true">
                <g transform="translate(26 30)">
                  <ObjectArt kind="usb-metal" size={0.5} />
                </g>
                <path
                  d="M55 30h20m-6-5 6 5-6 5"
                  stroke="#738d83"
                  fill="none"
                  strokeWidth="2"
                />
                <rect
                  x="87"
                  y="10"
                  width="35"
                  height="35"
                  rx="12"
                  fill="#9fcbb7"
                />
                <circle cx="98" cy="26" r="3" fill="#2c4c47" />
                <circle cx="111" cy="26" r="3" fill="#2c4c47" />
              </svg>
            </div>
            {mode === "watch" ? (
              <ol className="pv-steps">
                {Array.from({ length: 8 }, (_, i) => (
                  <li key={i}>
                    <button
                      aria-current={i === step ? "step" : undefined}
                      onClick={() => select(i)}
                    >
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {tx(`step${i}` as Key)}
                      <i>{i < step ? "✓" : ""}</i>
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="pv-evidence">
                <h2>{tx("evidence")}</h2>
                {examples.map((e) => (
                  <div key={e.id}>
                    <svg viewBox="0 0 100 60" aria-hidden="true">
                      <g transform="translate(50 30)">
                        <ObjectArt
                          kind={e.id === "long" ? "usb-metal" : "usb-compact"}
                          size={0.7}
                        />
                      </g>
                    </svg>
                    <strong>{tx(e.label)}</strong>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
        <footer className="pv-note">{tx("note")}</footer>
      </main>
    </div>
  );
}
