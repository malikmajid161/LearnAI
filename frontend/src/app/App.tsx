import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Play,
  Pause,
  RotateCcw,
  SlidersHorizontal,
  Leaf,
  Globe,
  Check,
  FlaskConical,
  ChevronRight,
  GraduationCap,
} from "lucide-react";
import { Button } from "../ui/button";
import { createRuntime, type Runtime } from "./runtime";
import { useLesson } from "./store";
import { Classroom } from "./Classroom";
import { VoiceLesson } from "./VoiceLesson";
import { explainRomanStep, romanDialogue } from "./roman-urdu";
import { lessonAudio, sayClips, sayDurations } from "./lesson-audio";
import type { Weights, Label } from "../engine/types";
declare global {
  interface Window {
    __learnaiDiagnostics?: {
      read: () => {
        motion: ReturnType<Runtime["world"]["motion"]>;
        world: ReturnType<Runtime["world"]["snapshot"]>;
        performance: ReturnType<Runtime["world"]["performance"]>;
        updates: number;
        status: string;
        voice: {
          playing: boolean;
          currentTime: number;
          volume: number;
          muted: boolean;
        };
      };
    };
  }
}
export function App() {
  const { t, i18n } = useTranslation(),
    state = useLesson(),
    host = useRef<HTMLDivElement>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const liveAudio = useRef<HTMLAudioElement | null>(null);
  const [explainSteps, setExplainSteps] = useState(true);
  const [controlTab, setControlTab] = useState<
    "weights" | "examples" | "test" | "explain"
  >("weights");
  const [runtime, setRuntime] = useState<Runtime | null>(null),
    [startupError, setStartupError] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const [selected, setSelected] = useState(0),
    [testColor, setTestColor] = useState(0.82),
    [testSize, setTestSize] = useState(0.72),
    [fps, setFps] = useState(0);
  useEffect(() => {
    let disposed = false,
      instance: Runtime | undefined;
    void createRuntime(host.current!)
      .then((r) => {
        instance = r;
        if (disposed) {
          r.dispose();
          return;
        }
        setRuntime(r);
        window.__learnaiDiagnostics = {
          read: () => ({
            motion: r.world.motion(),
            world: r.world.snapshot(),
            performance: r.world.performance(),
            updates: useLesson.getState().updates,
            status: useLesson.getState().director.status,
            voice: {
              playing: !!liveAudio.current && !liveAudio.current.paused,
              currentTime: liveAudio.current?.currentTime ?? 0,
              volume: liveAudio.current?.volume ?? 0,
              muted: liveAudio.current?.muted ?? true,
            },
          }),
        };
      })
      .catch((e) => {
        if (!disposed)
          setStartupError(e instanceof Error ? e.message : String(e));
      });
    return () => {
      disposed = true;
      instance?.dispose();
      delete window.__learnaiDiagnostics;
    };
  }, []);
  useEffect(() => {
    const language = i18n.language === "ur" ? "ur" : "en";
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ur" ? "rtl" : "ltr";
    runtime?.setLanguage(language);
  }, [i18n.language, runtime]);
  useEffect(() => {
    if (!runtime) return;
    runtime.director.explanationPacing = explainSteps;
    runtime.director.narrationDurations = sayDurations;
  }, [runtime, explainSteps]);
  useEffect(() => {
    if (!runtime || !explainSteps) return;
    const audio = new Audio();
    liveAudio.current = audio;
    audio.preservesPitch = true;
    const play = (id: string) => {
      const url = lessonAudio(id);
      if (!url) return;
      audio.src = url;
      audio.playbackRate = runtime.director.clock.speed;
      void audio
        .play()
        .catch(() =>
          setMessage(
            "Awaaz ke liye Play dobara dabayein aur tab ka sound on rakhein.",
          ),
        );
    };
    const onSay = ({ key }: { key: string }) => {
      if (sayClips[key]) play(sayClips[key]);
    };
    const onStep = ({ error }: { error: number }) =>
      play(error === 0 ? "live_correct" : "live_wrong");
    const onControl = ({
      status,
      speed,
    }: {
      status: string;
      speed: number;
    }) => {
      audio.playbackRate = speed;
      if (status === "paused" || status === "idle" || status === "error")
        audio.pause();
      else if (
        status === "running" &&
        audio.src &&
        audio.paused &&
        !audio.ended &&
        audio.currentTime > 0
      )
        void audio.play().catch(() => {});
    };
    runtime.bus.on("dialogue", onSay);
    runtime.bus.on("weights_updated", onStep);
    runtime.bus.on("director_state", onControl);
    return () => {
      audio.pause();
      audio.removeAttribute("src");
      liveAudio.current = null;
      runtime.bus.off("dialogue", onSay);
      runtime.bus.off("weights_updated", onStep);
      runtime.bus.off("director_state", onControl);
    };
  }, [runtime, explainSteps]);
  useEffect(() => {
    if (!runtime) return;
    const timer = setInterval(
      () => setFps(runtime.world.performance().meanFps),
      1000,
    );
    return () => clearInterval(timer);
  }, [runtime]);
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const paused = state.director.status === "paused",
    playing = state.director.status === "running",
    canEdit =
      !!runtime && state.graphReady && (paused || state.inspecting) && !busy;
  const current = state.dataset[selected],
    model = state.model;
  useEffect(() => {
    if (!runtime || !state.graphReady) return;
    void runtime.model
      .predict({ id: "student-test", color: testColor, size: testSize })
      .catch((e) => setMessage(e instanceof Error ? e.message : String(e)));
  }, [
    runtime,
    state.graphReady,
    testColor,
    testSize,
    model?.w1,
    model?.w2,
    model?.b,
  ]);
  const setWeight = (key: keyof Weights, value: number) => {
    if (!runtime || !model || !canEdit) return;
    void runtime.model
      .setWeights({
        w1: model.w1,
        w2: model.w2,
        b: model.b,
        [key]: value,
      })
      .catch((e) => setMessage(e instanceof Error ? e.message : String(e)));
  };
  const editExample = (key: "color" | "size" | "label", value: number) => {
    if (!runtime || !canEdit) return;
    const changed = state.dataset.map((m, i) =>
      i === selected
        ? { ...m, [key]: key === "label" ? (value as Label) : value }
        : m,
    );
    void run(async () => {
      await runtime.model.setDataset(changed);
      setMessage(t("newData"));
    });
  };
  const statusKey = {
    idle: "ready",
    running: "running",
    paused: "paused",
    finished: "finished",
    error: "error",
  }[state.director.status];
  return (
    <div className="application">
      <header className="app-header">
        <a className="logo" href="#">
          <span className="logo-mark">
            L<Leaf size={16} />
          </span>
          {t("brand")}
        </a>
        <span className="course-label">{t("course")}</span>
        <div className="header-right">
          <span className="offline">
            <Check size={14} />
            {t("offline")}
          </span>
          <Button
            variant="secondary"
            onClick={() =>
              void i18n.changeLanguage(i18n.language === "en" ? "ur" : "en")
            }
            aria-label={
              i18n.language === "en" ? "Switch to Urdu" : "Switch to English"
            }
          >
            <Globe size={16} />
            {i18n.language === "en" ? "اردو" : "English"}
          </Button>
        </div>
      </header>
      <div className="app-layout">
        <aside className="lesson-sidebar">
          <div className="chapter-stamp">
            <GraduationCap size={23} />
            <div>
              <strong>{t("chapter")}</strong>
              <small>{t("topic")}</small>
            </div>
          </div>
          <div className="sidebar-steps">
            <div className="path-step active">
              <span>01</span>
              <div>
                <strong>{t("learn")}</strong>
                <small>{t("scene")} 5–6</small>
              </div>
            </div>
            <button
              className="path-step"
              disabled={!runtime || !state.graphReady}
              onClick={() => runtime?.director.whatIf()}
            >
              <span>02</span>
              <div>
                <strong>{t("look")}</strong>
                <small>{t("weights")}</small>
              </div>
            </button>
            <button
              className="path-step"
              disabled={!runtime || !state.graphReady}
              onClick={() => runtime?.director.whatIf()}
            >
              <span>03</span>
              <div>
                <strong>{t("do")}</strong>
                <small>{t("datasetTitle")}</small>
              </div>
            </button>
          </div>
          <div className="sidebar-note">
            <FlaskConical size={21} />
            <p>{t("hint")}</p>
          </div>
          <div className="sidebar-foot">
            <span>{t("chapterProgress")}</span>
            <div className="progress-bar">
              <i
                style={{
                  width: `${state.director.total ? (state.director.step / state.director.total) * 100 : 0}%`,
                }}
              />
            </div>
            <small>{t("review")}</small>
          </div>
        </aside>
        <main>
          <div className="breadcrumb">
            {t("chapter")}
            <ChevronRight size={13} />
            {t("learn")}
          </div>
          <div className="page-heading">
            <div>
              <div className="eyebrow">{t("topic")}</div>
              <h1>{t("title")}</h1>
              <p>{t("subtitle")}</p>
            </div>
            <span className="seed-label" dir="ltr">
              {t("seed")}
            </span>
          </div>
          <details
            className="guide-drawer"
            open={guideOpen}
            onToggle={(e) => setGuideOpen(e.currentTarget.open)}
          >
            <summary>
              {i18n.language === "ur"
                ? "استاد کی وضاحت اور تجربے کی رہنمائی"
                : "Teacher explanation & experiment guide"}
            </summary>
            <Classroom
              runtime={runtime}
              onStageChange={() => setGuideOpen(false)}
            />
          </details>
          <div className="workspace-grid">
            <section className="scene-panel">
              <div className="scene-topline">
                <span className="live-badge">
                  <i />
                  {t(statusKey)}
                </span>
                <span>
                  {t("performance")}: <b dir="ltr">{Math.round(fps)} fps</b>
                </span>
              </div>
              <div
                className="canvas-frame"
                dir="ltr"
                role="img"
                aria-label={t("title")}
              >
                <div
                  ref={host}
                  className="phaser-host"
                  data-testid="phaser-host"
                />
                {!runtime && (
                  <div className="startup">
                    {startupError ? t("failed") : t("load")}
                  </div>
                )}
              </div>
              <div className="graph-legend">
                <span>
                  <i className="good-dot" />
                  {t("legendGood")}
                </span>
                <span>
                  <i className="bad-dot" />
                  {t("legendBad")}
                </span>
                <span>
                  <i className="line-dot" />
                  {t("legendLine")}
                </span>
              </div>
              {state.lastStep && (
                <div className="board-calculation" dir="ltr" aria-live="off">
                  <strong>
                    {i18n.language === "ur"
                      ? "اصل تربیتی قدم"
                      : "Actual training step"}{" "}
                    · {state.lastStep.sampleId}
                  </strong>
                  <span>
                    {i18n.language === "ur" ? "اندازہ" : "Prediction"}:{" "}
                    {state.lastStep.prediction} →{" "}
                    {i18n.language === "ur" ? "غلطی" : "Error"}:{" "}
                    {state.lastStep.error}
                  </span>
                  <code>
                    w₁: {state.lastStep.before?.w1.toFixed(3) ?? "?"} →{" "}
                    {state.lastStep.w1.toFixed(3)} · w₂:{" "}
                    {state.lastStep.before?.w2.toFixed(3) ?? "?"} →{" "}
                    {state.lastStep.w2.toFixed(3)} · b:{" "}
                    {state.lastStep.before?.b.toFixed(3) ?? "?"} →{" "}
                    {state.lastStep.b.toFixed(3)}
                  </code>
                </div>
              )}
              <div className="player-controls">
                <Button
                  onClick={() => runtime && void runtime.start()}
                  disabled={!runtime || busy || playing || paused}
                  data-testid="play"
                >
                  <Play size={16} />
                  {state.director.status === "finished"
                    ? t("restart")
                    : t("start")}
                </Button>
                <Button
                  variant="secondary"
                  disabled={
                    !runtime ||
                    state.director.status === "idle" ||
                    state.director.status === "error"
                  }
                  onClick={() =>
                    paused
                      ? runtime?.director.resume()
                      : runtime?.director.pause()
                  }
                  data-testid="pause"
                >
                  {paused ? <Play size={16} /> : <Pause size={16} />}
                  {paused ? t("resume") : t("pause")}
                </Button>
                <Button
                  variant="ghost"
                  disabled={!runtime || !state.graphReady}
                  onClick={() => runtime?.director.whatIf()}
                  data-testid="whatif"
                >
                  <SlidersHorizontal size={16} />
                  {t("whatif")}
                </Button>
                <label className="explain-toggle">
                  <input
                    type="checkbox"
                    checked={explainSteps}
                    onChange={(e) => setExplainSteps(e.target.checked)}
                    aria-label="Explain each step"
                  />{" "}
                  Roman Urdu: har step samjhao
                </label>
                <label className="speed-control">
                  {t("speed")}
                  <select
                    aria-label={t("speed")}
                    value={state.director.speed}
                    onChange={(e) =>
                      runtime?.director.setSpeed(Number(e.target.value))
                    }
                    dir="ltr"
                  >
                    {[0.5, 1, 1.5, 2].map((speed) => (
                      <option key={speed} value={speed}>
                        {speed}×
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <section className="stat-row" aria-label="Model statistics">
                {[
                  ["mistakes", String(model?.mistakes ?? 0), "mistakes"],
                  ["epochs", String(model?.epoch ?? 0), "epochs"],
                  [
                    "agreement",
                    `${Math.round((model?.accuracy ?? 0) * 100)}%`,
                    "accuracy",
                  ],
                  ["updateCount", String(state.updates), "updates"],
                ].map(([label, value, id]) => (
                  <div className="stat-card" key={id}>
                    <span>{t(label)}</span>
                    <strong data-testid={id} dir="ltr">
                      {value}
                    </strong>
                  </div>
                ))}
              </section>
              <motion.section
                className="dialogue-card"
                aria-live="polite"
                key={state.dialogue.key}
                initial={{ opacity: 0.4, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <span className="speaker-icon">“</span>
                <div>
                  <small>
                    {state.dialogue.character === "Narrator"
                      ? i18n.language === "ur"
                        ? "راوی"
                        : "NARRATOR"
                      : state.dialogue.character === "Robo"
                        ? t("robo")
                        : i18n.language === "ur"
                          ? state.dialogue.character === "Teacher"
                            ? "استاد"
                            : "طالب علم"
                          : state.dialogue.character}
                  </small>
                  <p
                    dir={explainSteps ? "ltr" : undefined}
                    lang={explainSteps ? "ur-Latn" : undefined}
                    data-testid="live-explanation"
                  >
                    {explainSteps && state.lastStep
                      ? explainRomanStep(state.lastStep).text
                      : explainSteps
                        ? (romanDialogue[state.dialogue.key] ??
                          t(state.dialogue.key))
                        : t(state.dialogue.key)}
                  </p>
                  {explainSteps && (
                    <p
                      className="mobile-step-explanation"
                      lang="ur-Latn"
                      dir="ltr"
                    >
                      {state.lastStep
                        ? explainRomanStep(state.lastStep).short
                        : (romanDialogue[state.dialogue.key] ??
                          t(state.dialogue.key))}
                    </p>
                  )}
                  {state.labelKey && (
                    <span className="feature-tag">{t(state.labelKey)}</span>
                  )}
                </div>
              </motion.section>
              {state.trainingResult && (
                <div className="feedback success" role="status">
                  {t(
                    state.trainingResult.converged
                      ? "separable"
                      : "notSeparable",
                  )}
                </div>
              )}
              {(message || startupError || state.director.error) && (
                <div className="feedback" role="status">
                  {message || startupError || state.director.error}
                </div>
              )}
              {state.inspecting && (
                <div className="snapshot-note">{t("snapshot")}</div>
              )}
            </section>
            <aside className="inspector">
              <div
                className="control-tabs"
                role="tablist"
                aria-label={
                  i18n.language === "ur"
                    ? "تجربے کے کنٹرول"
                    : "Experiment controls"
                }
              >
                {(["weights", "examples", "test", "explain"] as const).map(
                  (tab, i) => (
                    <button
                      key={tab}
                      role="tab"
                      id={`tab-${tab}`}
                      aria-selected={controlTab === tab}
                      aria-controls={`panel-${tab}`}
                      onClick={() => setControlTab(tab)}
                    >
                      {i18n.language === "ur"
                        ? ["وزن", "مثالیں", "آزماؤ", "سمجھو"][i]
                        : ["Weights", "Examples", "Test", "Samjho"][i]}
                    </button>
                  ),
                )}
              </div>
              <div
                role="tabpanel"
                id="panel-explain"
                aria-labelledby="tab-explain"
                hidden={controlTab !== "explain"}
              >
                <VoiceLesson
                  active={controlTab === "explain"}
                  simulationRunning={playing}
                  onListen={() => {
                    if (playing) runtime?.director.pause();
                  }}
                />
              </div>
              <div
                role="tabpanel"
                id="panel-weights"
                aria-labelledby="tab-weights"
                hidden={controlTab !== "weights"}
              >
                <div className="panel-heading">
                  <SlidersHorizontal size={18} />
                  <h2>{t("inside")}</h2>
                </div>
                <p className="inspector-hint">
                  {t(state.inspecting ? "activeInspect" : "inspectHint")}
                </p>
                <div className="formula-block">
                  <span>{t("formula")}</span>
                  <code dir="ltr">w₁ × color + w₂ × size + b = 0</code>
                </div>
                <div className="simple-rule">
                  <p>
                    {i18n.language === "ur"
                      ? "۱۔ دائیں جانے سے آم زیادہ پیلا، اوپر جانے سے زیادہ بڑا ہوتا ہے۔"
                      : "1. Further right = more yellow. Higher up = bigger mango."}
                  </p>
                  <p>
                    {i18n.language === "ur"
                      ? "۲۔ ماڈل رنگ، سائز اور بائس سے ایک اسکور بناتا ہے۔ صفر یا زیادہ: اچھا۔ صفر سے کم: خراب۔"
                      : "2. Color, size and bias give a score: zero or above = Good; below zero = Bad."}
                  </p>
                  <p>
                    {i18n.language === "ur"
                      ? "۳۔ لکیر اسکور صفر والی جگہ ہے۔ غلط جواب پر ماڈل وزن بدلتا ہے، اس لیے لکیر بدلتی ہے۔"
                      : "3. The line is where the score is zero. A wrong answer changes the weights, so the line moves."}
                  </p>
                </div>
                {(["w1", "w2", "b"] as const).map((key, i) => (
                  <label className="slider-group" key={key}>
                    <span>
                      {t(["colorWeight", "sizeWeight", "bias"][i])}
                      <b dir="ltr" data-testid={`weight-${key}`}>
                        {model?.[key].toFixed(3) ?? "—"}
                      </b>
                    </span>
                    <input
                      type="range"
                      min="-2"
                      max="2"
                      step=".01"
                      value={model?.[key] ?? 0}
                      disabled={!canEdit}
                      onInput={(e) =>
                        setWeight(key, Number(e.currentTarget.value))
                      }
                      dir="ltr"
                      aria-label={t(["colorWeight", "sizeWeight", "bias"][i])}
                    />
                  </label>
                ))}
              </div>
              <div
                className="inspector-actions"
                hidden={controlTab === "explain"}
              >
                <Button
                  variant="secondary"
                  disabled={!runtime || !paused || busy}
                  onClick={() => runtime && void runtime.director.replayStep()}
                >
                  <RotateCcw size={15} />
                  {t("replay")}
                </Button>
                <Button
                  disabled={!canEdit}
                  onClick={() =>
                    runtime && void runtime.director.trainEditedData()
                  }
                >
                  <Play size={15} />
                  {t("retrain")}
                </Button>
              </div>
              <div className="robo-state">
                <span className="robot-status">{t("robo")}</span>
                <span>
                  {t(
                    state.activeSample
                      ? model?.mistakes
                        ? "confused"
                        : "happy"
                      : "normal",
                  )}
                </span>
              </div>
              <section className="experiment-grid">
                <div
                  className="experiment-card"
                  role="tabpanel"
                  id="panel-examples"
                  aria-labelledby="tab-examples"
                  hidden={controlTab !== "examples"}
                >
                  <div className="panel-heading">
                    <FlaskConical size={20} />
                    <h2>{t("datasetTitle")}</h2>
                  </div>
                  <p>{t("editHint")}</p>
                  <label className="field-label">
                    {t("sample")}
                    <select
                      value={selected}
                      onChange={(e) => setSelected(Number(e.target.value))}
                    >
                      {state.dataset.map((m, index) => (
                        <option key={m.id} value={index}>
                          {index + 1} · {m.id}
                        </option>
                      ))}
                    </select>
                  </label>
                  {current && (
                    <>
                      <div className="example-fields">
                        {(["color", "size"] as const).map((key) => (
                          <label key={key}>
                            {t(key === "color" ? "feature" : "size")}
                            <input
                              type="number"
                              min="0"
                              max="1"
                              step=".01"
                              value={current[key]}
                              disabled={!canEdit}
                              onChange={(e) => {
                                const value = Number(e.target.value);
                                if (
                                  Number.isFinite(value) &&
                                  value >= 0 &&
                                  value <= 1
                                )
                                  editExample(key, value);
                              }}
                              aria-label={t(
                                key === "color" ? "feature" : "size",
                              )}
                            />
                          </label>
                        ))}
                        <label>
                          {t("label")}
                          <select
                            value={current.label}
                            disabled={!canEdit}
                            onChange={(e) =>
                              editExample("label", Number(e.target.value))
                            }
                          >
                            <option value="1">{t("good")}</option>
                            <option value="0">{t("bad")}</option>
                          </select>
                        </label>
                      </div>
                      <Button
                        variant="secondary"
                        disabled={!canEdit}
                        onClick={() =>
                          runtime &&
                          void run(() => runtime.model.trainStep(selected))
                        }
                      >
                        {t("teach")}
                      </Button>
                    </>
                  )}
                </div>
                <div
                  className="experiment-card"
                  role="tabpanel"
                  id="panel-test"
                  aria-labelledby="tab-test"
                  hidden={controlTab !== "test"}
                >
                  <h2>{t("prediction")}</h2>
                  <div className="test-features">
                    <label>
                      {t("feature")}
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step=".01"
                        value={testColor}
                        onInput={(e) =>
                          setTestColor(Number(e.currentTarget.value))
                        }
                        dir="ltr"
                        aria-label={t("feature") + " · test"}
                      />
                      <b dir="ltr">{testColor.toFixed(2)}</b>
                    </label>
                    <label>
                      {t("size")}
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step=".01"
                        value={testSize}
                        onInput={(e) =>
                          setTestSize(Number(e.currentTarget.value))
                        }
                        dir="ltr"
                        aria-label={t("size") + " · test"}
                      />
                      <b dir="ltr">{testSize.toFixed(2)}</b>
                    </label>
                  </div>
                  <Button
                    variant="secondary"
                    disabled={!runtime || !state.graphReady || busy}
                    onClick={() =>
                      runtime &&
                      void run(() =>
                        runtime.model.predict({
                          id: "student-test",
                          color: testColor,
                          size: testSize,
                        }),
                      )
                    }
                  >
                    {t("predict")}
                  </Button>
                  <div className="prediction-result" data-testid="prediction">
                    {state.prediction ? (
                      <>
                        <b>{t(state.prediction.label ? "good" : "bad")}</b>
                        <span>
                          {t("margin")}:{" "}
                          <span dir="ltr">
                            {state.prediction.margin.toFixed(3)}
                          </span>
                        </span>
                      </>
                    ) : (
                      t("noPrediction")
                    )}
                  </div>
                  <small>{t("marginHelp")}</small>
                  {state.prediction && (
                    <div className="simple-rule" aria-live="polite">
                      <strong>
                        {i18n.language === "ur"
                          ? "یہ جواب کیوں آیا؟"
                          : "Why this answer?"}
                      </strong>
                      {state.prediction.weights && (
                        <p>
                          <code dir="ltr">
                            ({state.prediction.weights.w1.toFixed(2)} ×{" "}
                            {state.prediction.color.toFixed(2)}) + (
                            {state.prediction.weights.w2.toFixed(2)} ×{" "}
                            {state.prediction.size.toFixed(2)}) +{" "}
                            {state.prediction.weights.b.toFixed(2)} ≈{" "}
                            {state.prediction.score.toFixed(3)}
                          </code>
                        </p>
                      )}
                      <p>
                        {i18n.language === "ur"
                          ? "اس آم کے لیے اصل ماڈل کا اسکور: "
                          : "The real model's score for this mango: "}
                        <b dir="ltr">{state.prediction.score.toFixed(3)}</b>.
                      </p>
                      <p>
                        {state.prediction.label
                          ? i18n.language === "ur"
                            ? "اسکور صفر یا زیادہ ہے، اس لیے ماڈل اچھا کہتا ہے۔"
                            : "It is zero or above, so the model says Good."
                          : i18n.language === "ur"
                            ? "اسکور صفر سے کم ہے، اس لیے ماڈل خراب کہتا ہے۔"
                            : "It is below zero, so the model says Bad."}
                      </p>
                      <p>
                        {i18n.language === "ur"
                          ? "سلائیڈر بدلو: یہ آم بورڈ پر چلے گا اور جواب خود بدل جائے گا۔"
                          : "Move a slider: the mango moves on the board and its answer updates automatically."}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </aside>
          </div>
          <footer>
            <span>{t("footer")}</span>
            <span>{t("noInternet")}</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
