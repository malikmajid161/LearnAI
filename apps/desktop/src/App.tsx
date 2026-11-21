import { useEffect, useRef, useState } from "react";
import {
  PlayerView,
  PLAYER_LABEL_IDS,
  type PlayerLabels,
} from "@learnai/player";
import { Classroom, ObjectArt } from "@learnai/stage/classroom";
import { makeRuntime, text as t, type Runtime } from "./runtime";
import type { LabState } from "./lab";
import { Board } from "./Board";
import { Explore } from "./Explore";
export function App() {
  const [, redraw] = useState(0),
    [started, setStarted] = useState(false),
    [exploring, setExploring] = useState(false),
    [hint, setHint] = useState(false),
    [reduceMotion, setReduceMotion] = useState(false);
  const runtimeRef = useRef<Runtime | null>(null),
    saved = useRef<{ lab: LabState; paused: boolean } | null>(null);
  useEffect(() => {
    const runtime = makeRuntime(() => redraw((n) => n + 1));
    runtimeRef.current = runtime;
    redraw((n) => n + 1);
    return () => {
      runtime.destroy();
      runtimeRef.current = null;
    };
  }, []);
  const runtime = runtimeRef.current;
  const state = runtime?.player.getState(),
    lab = runtime?.lab.snapshot(),
    world = runtime?.world.snapshot();
  const scene = lab?.scene ?? 1,
    lang = state?.lang ?? "en";
  const openExplore = () => {
    if (!runtime) return;
    saved.current = {
      lab: runtime.lab.snapshot(),
      paused: runtime.player.getState().paused,
    };
    runtime.player.pause();
    setExploring(true);
  };
  const closeExplore = () => {
    if (!runtime) return;
    if (saved.current) {
      runtime.lab.restore(saved.current.lab);
      if (!saved.current.paused) runtime.player.resume();
    }
    setExploring(false);
  };
  const group =
    scene <= 3 ? "human" : scene <= 5 ? "ai" : scene <= 8 ? "calc" : "connect";
  const audioStatus = runtime?.audio.getStatus();
  const labels = Object.fromEntries(
    PLAYER_LABEL_IDS.map((key) => [key, t(key)]),
  ) as PlayerLabels;
  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="./">
          <span className="brand-icon" aria-hidden="true">
            ✦
          </span>
          {t("app.brand")}
        </a>
        <span className="topbar-chapter">{t("app.chapter")}</span>
        <span className="offline-badge">
          <i />
          {t("app.available")}
        </span>
      </header>
      <main>
        <div className="lesson-heading">
          <div>
            <span className="eyebrow">{t("app.guide")}</span>
            <h1>{t("lesson.title")}</h1>
            <p>{t("lesson.subtitle")}</p>
          </div>
          <span className="duration-badge">{t("app.estimate")}</span>
        </div>
        {!started ? (
          <section className="intro-card">
            <div className="intro-art">
              <Classroom
                state={{
                  clock: 0,
                  actors: [
                    {
                      id: "teacher",
                      rig: "teacher",
                      at: { x: 31, y: 82 },
                      move: "idle",
                      since: 0,
                    },
                    {
                      id: "student",
                      rig: "student",
                      at: { x: 57, y: 82 },
                      move: "listen",
                      since: 0,
                    },
                  ],
                  props: [
                    { id: "usb", asset: "usb-metal", at: { x: 40, y: 66.5 } },
                  ],
                }}
                title={t("stage.title")}
                labels={{
                  teacher: t("stage.teacher"),
                  student: t("stage.student"),
                }}
                covers={2}
                board={
                  <g fill="#f8f0d6" textAnchor="middle">
                    <text x="508" y="161" fontSize="40">
                      ?
                    </text>
                    <text x="508" y="230" fontSize="21">
                      {t("app.objective")}
                    </text>
                  </g>
                }
              />
            </div>
            <div className="intro-copy">
              <span className="eyebrow">{t("panel.human")}</span>
              <h2>{t("app.objective")}</h2>
              <p>{t("app.intro")}</p>
              <button
                type="button"
                className="primary"
                disabled={!runtime}
                onClick={() => {
                  setStarted(true);
                  runtime?.start();
                }}
              >
                {t("app.start")}
                <span aria-hidden="true">→</span>
              </button>
              <small>{t("app.voice.synthetic")}</small>
            </div>
          </section>
        ) : (
          runtime &&
          state &&
          lab &&
          world && (
            <>
              <div className="lesson-mode">
                <div>
                  <button
                    type="button"
                    className={!exploring ? "selected" : ""}
                    onClick={closeExplore}
                  >
                    {t("app.lesson")}
                  </button>
                  <button
                    type="button"
                    disabled={!state.finished}
                    title={
                      !state.finished ? t("app.explore.locked") : undefined
                    }
                    className={exploring ? "selected" : ""}
                    onClick={openExplore}
                  >
                    {t("app.explore")}
                  </button>
                </div>
                <span>
                  {t("app.scene") +
                    " " +
                    scene +
                    " " +
                    t("app.of") +
                    " 9 · " +
                    t("scene." + scene)}
                </span>
              </div>
              {exploring ? (
                <Explore runtime={runtime} />
              ) : (
                <div className="classroom-layout">
                  <div className="lesson-surface">
                    <PlayerView
                      player={runtime.player}
                      labels={labels}
                      reduceMotion={reduceMotion}
                      onHint={() => setHint(!hint)}
                      stage={
                        <Classroom
                          state={world}
                          title={t("stage.title")}
                          labels={{
                            teacher: t("stage.teacher"),
                            student: t("stage.student"),
                            robot: t("stage.robot"),
                          }}
                          covers={lab.covers}
                          speaker={
                            runtime.audio.speaker() === "narrator"
                              ? undefined
                              : runtime.audio.speaker()
                          }
                          speaking={runtime.audio.isSpeaking()}
                          reduceMotion={reduceMotion}
                          board={<Board lab={lab} world={world} />}
                          foreground={
                            scene >= 2 &&
                            scene <= 3 &&
                            lab.memory.length > 0 ? (
                              <g
                                transform={`translate(${Math.max(260, Math.min(550, (world.actors.find((a) => a.id === "student")?.at.x ?? 40) * 10 - 70))} 277)`}
                              >
                                <rect
                                  width={lab.memory.length * 43 + 16}
                                  height="51"
                                  rx="22"
                                  fill="#fff9e8"
                                  stroke="#b9cdb7"
                                  strokeWidth="2"
                                />
                                <circle cx="55" cy="61" r="6" fill="#fff9e8" />
                                <circle cx="63" cy="74" r="3" fill="#fff9e8" />
                                {lab.memory.map((id, i) => (
                                  <g
                                    key={id}
                                    transform={`translate(${30 + i * 43} 25)`}
                                  >
                                    <ObjectArt
                                      kind={
                                        id === "mouse" ? "mouse" : "usb-" + id
                                      }
                                      size={0.44}
                                    />
                                  </g>
                                ))}
                              </g>
                            ) : undefined
                          }
                        />
                      }
                    />
                    <div className="speaker-line">
                      <span
                        className="speaker-dot"
                        data-active={runtime.audio.isSpeaking()}
                      />
                      {t("speaker." + (runtime.audio.speaker() ?? "narrator"))}
                      <span>
                        {runtime.audio.getStatus() === "ur-pending" ||
                        lang === "ur"
                          ? t("audio.ur.pending")
                          : t("audio.en")}
                      </span>
                    </div>
                    {hint && (
                      <aside className="hint-card" role="status">
                        {t("app.hint")}
                      </aside>
                    )}
                    {(audioStatus === "error" || audioStatus === "blocked") && (
                      <button
                        type="button"
                        className="audio-warning"
                        onClick={() =>
                          audioStatus === "blocked"
                            ? runtime.audio.resume()
                            : runtime.player.repeat()
                        }
                      >
                        {t(
                          audioStatus === "blocked"
                            ? "app.voice.blocked"
                            : "app.voice.error",
                        )}
                      </button>
                    )}
                    {state.finished && (
                      <div className="end-actions">
                        <strong>{t("app.done")}</strong>
                        <div>
                          <button
                            type="button"
                            onClick={() => runtime.replay()}
                          >
                            {t("control.repeat")}
                          </button>
                          <button
                            type="button"
                            className="primary"
                            onClick={openExplore}
                          >
                            {t("control.teach")}
                            <span aria-hidden="true">→</span>
                          </button>
                        </div>
                        <small>{t("app.nextlesson")}</small>
                      </div>
                    )}
                  </div>
                  <aside className="learning-sidebar">
                    <span className="eyebrow">{t("panel." + group)}</span>
                    <h2>{t("panel." + group + ".title")}</h2>
                    <p>{t("panel." + group + ".body")}</p>
                    {scene <= 3 && (
                      <div className="memory-panel">
                        <h3>{t("panel.memory")}</h3>
                        {lab.memory.length === 0 ? (
                          <p className="empty-note">
                            {t("panel.memory.empty")}
                          </p>
                        ) : (
                          lab.memory.map((id) => (
                            <div className="memory-card" key={id}>
                              <svg viewBox="-40 -35 80 70" aria-hidden="true">
                                <ObjectArt
                                  kind={id === "mouse" ? "mouse" : "usb-" + id}
                                />
                              </svg>
                              <div>
                                <strong>
                                  {t(
                                    id === "mouse"
                                      ? "stage.mouse"
                                      : "stage.usb",
                                  )}
                                </strong>
                                <small>{t("stage." + id)}</small>
                              </div>
                              <span aria-hidden="true">✓</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                    {scene >= 4 && scene <= 5 && (
                      <div className="evidence-panel">
                        <h3>
                          {t("panel.training")}
                          <span>{lab.model.examples.length}</span>
                        </h3>
                        {lab.model.examples.length === 0 ? (
                          <p className="empty-note">{t("panel.ai.empty")}</p>
                        ) : (
                          lab.model.examples.map((e) => (
                            <div className="evidence-row" key={e.id}>
                              <span className="example-dot" />
                              {t("stage." + e.id)}
                              <strong>{t("stage.usb")}</strong>
                            </div>
                          ))
                        )}
                        <p className="small-note">{t("model.note")}</p>
                      </div>
                    )}
                    {scene >= 6 && lab.history.length > 0 && (
                      <div className="timing-panel">
                        <h3>{t("timing.demo")}</h3>
                        {lab.history.map((row) => (
                          <div key={row.kind}>
                            <span>{t("stage." + row.kind)}</span>
                            <strong>
                              {(row.childStopped! / 1000).toFixed(1) + "s"}
                            </strong>
                            <strong>
                              {(row.robotStopped! / 1000).toFixed(1) + "s"}
                            </strong>
                          </div>
                        ))}
                        <p>{t("timing.note")}</p>
                      </div>
                    )}
                    <div className="sidebar-foot">
                      <span aria-hidden="true">✧</span>
                      <p>
                        {t(
                          scene <= 3
                            ? "panel.human.note"
                            : scene <= 5
                              ? "analogy.note"
                              : "panel.calc.note",
                        )}
                      </p>
                    </div>
                  </aside>
                </div>
              )}
              <div className="lesson-settings">
                <button
                  type="button"
                  aria-pressed={runtime.audio.isEnabled()}
                  onClick={() =>
                    runtime.audio.setEnabled(!runtime.audio.isEnabled())
                  }
                >
                  {t(
                    runtime.audio.isEnabled()
                      ? "app.voice.on"
                      : "app.voice.off",
                  )}
                </button>
                <label>
                  <input
                    type="checkbox"
                    checked={reduceMotion}
                    onChange={(e) => setReduceMotion(e.target.checked)}
                  />
                  {t("app.motion")}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setExploring(false);
                    runtime.replay();
                  }}
                >
                  {t("app.restart")}
                </button>
              </div>
            </>
          )
        )}
        <details className="lesson-notes">
          <summary>{t("app.notes")}</summary>
          <p>{t("app.notes.body")}</p>
          <small>{t("app.pending")}</small>
        </details>
      </main>
      <footer>
        {t("app.brand")}
        <span>{t("app.chapter")}</span>
      </footer>
    </div>
  );
}
