// What if implementation. Owner: Majid.
import { simulateTraffic } from "./traffic";
import { useEffect, useRef, useState } from "react";
import { TrafficVisual } from "./TrafficVisual";
const scenarios = [
  {
    title: "Balanced arrivals",
    section: 7,
    traffic: "quiet" as const,
    description:
      "Compare both controllers when vehicles arrive at a lighter, steady rate.",
  },
  {
    title: "School rush",
    section: 7,
    traffic: "rush" as const,
    description:
      "Only east-road arrivals become more frequent. The same arrival pattern is sent to both controllers.",
  },
  {
    title: "Incorrect labels",
    section: 8,
    traffic: "rush" as const,
    description:
      "Keep the school-rush arrivals, swap the training labels and retrain. Compare the camera estimate and both outcomes.",
  },
];
/** What If at this module boundary. */
export function WhatIf({ onExplore }: { onExplore: () => void }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [scenario, setScenario] = useState(0),
    [seconds, setSeconds] = useState(0),
    [running, setRunning] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    last.current = 0;
    const update = (time: number) => {
      if (last.current) {
        const delta = (Math.min(100, time - last.current) / 1000) * 2;
        setSeconds((value) => {
          if (value + delta >= 60) {
            setRunning(false);
            return 60;
          }
          return value + delta;
        });
      }
      last.current = time;
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [running]);
  const current = scenarios[scenario];
  const observation = simulateTraffic(
    seconds,
    true,
    current.section,
    current.traffic,
  );
  return (
    <section className="what-if" aria-label="What if simulation">
      <header>
        <div>
          <p className="l12-kicker">Explore cause and effect</p>
          <h2>What if the conditions change?</h2>
          <p>
            Change one condition, then compare the live results. Each run uses
            the same arrival schedule for both controllers.
          </p>
        </div>
        <span>60-second experiment · 2× playback</span>
      </header>
      <button
        className="what-if-toggle"
        aria-expanded={open}
        aria-controls="lesson-two-what-if-controls"
        onClick={() => {
          if (!open) onExplore();
          setOpen(!open);
          setQuestion(false);
          setAnswer(null);
          setRunning(false);
        }}
      >
        {open ? "Close experiment" : "Try a change →"}
      </button>
      {open && (
        <div id="lesson-two-what-if-controls">
          <div className="what-if-options">
            {scenarios.map((s, i) => (
              <button
                key={s.title}
                aria-pressed={scenario === i}
                onClick={() => {
                  onExplore();
                  setScenario(i);
                  setQuestion(false);
                  setAnswer(null);
                  setSeconds(0);
                  setRunning(true);
                }}
              >
                {s.title}
              </button>
            ))}
          </div>
          <p className="what-if-description" aria-live="polite">
            {current.description}
          </p>
          <TrafficVisual
            section={current.section}
            seconds={seconds}
            traffic={current.traffic}
            hidePrediction={question && answer === null}
          />
          <div className="what-if-question">
            {!question ? (
              <button
                onClick={() => {
                  setRunning(false);
                  setQuestion(true);
                  setAnswer(null);
                }}
              >
                Pause and predict
              </button>
            ) : (
              <>
                <h3>Which label is nearer to this camera measurement?</h3>
                <p>
                  Vehicle pixels {observation.measurement} · Quiet average{" "}
                  {observation.means.quiet} · Busy average{" "}
                  {observation.means.busy}
                </p>
                <div className="what-if-answer-buttons">
                  {["quiet", "busy"].map((value) => (
                    <button
                      key={value}
                      disabled={answer !== null}
                      aria-pressed={answer === value}
                      onClick={() => setAnswer(value)}
                    >
                      {value === "quiet" ? "Quiet road" : "Busy road"}
                    </button>
                  ))}
                </div>
                {answer !== null && (
                  <p role="status">
                    <strong>
                      {answer === observation.demand
                        ? "Correct. "
                        : "Compare the distances again. "}
                    </strong>
                    The computed prediction is {observation.demand}, because
                    that learned class average is nearer to the measured pixels.
                    {current.section === 8
                      ? " Here the supplied training labels are deliberately wrong."
                      : " This estimate does not verify road safety."}
                  </p>
                )}
                <button
                  disabled={answer === null}
                  className="l12-primary"
                  onClick={() => {
                    setQuestion(false);
                    setRunning(seconds < 60);
                  }}
                >
                  Continue this simulation →
                </button>
              </>
            )}
          </div>
          <footer>
            <span>{seconds.toFixed(1)} / 60 simulated seconds</span>
            <div>
              <button
                className="l12-primary"
                disabled={question}
                onClick={() => {
                  onExplore();
                  if (seconds >= 60) setSeconds(0);
                  setRunning(!running);
                }}
              >
                {running
                  ? "Pause simulation"
                  : seconds >= 60
                    ? "Run again"
                    : "Run simulation"}
              </button>
              <button
                onClick={() => {
                  setSeconds(0);
                  setQuestion(false);
                  setAnswer(null);
                  setRunning(false);
                }}
              >
                Reset run
              </button>
            </div>
          </footer>
        </div>
      )}
    </section>
  );
}
