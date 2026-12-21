import { useEffect, useRef, useState } from "react";
import { World, type WorldState } from "@learnai/stage/world";
import content from "../../lesson01_01_what_is_ai/introduction.json";
import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import { AILabFloor, FACE_CARD, FACE_TRAY, labCast } from "./AILabFloor";
import { DemoFace, compareDemoFace, demoFaces } from "./DemoFace";

const commands = ["loadFace", "runModel", "checkFace"] as const;
type Command = (typeof commands)[number];
type Status = "ready" | "needPicture" | "needModel" | "finished" | "incomplete";
const travelTime = 680;
const stepExplanations = [
  "scanningFace",
  "comparingFace",
  "checkingUnlock",
] as const;

export function FaceUnlockLab({
  lessonWorld,
  lessonStation,
  lessonSpeaker,
  reducedMotion,
  pauseLesson,
  playNarration,
  autoPlay,
  lessonPaused,
}: {
  lessonWorld: WorldState;
  lessonStation: number;
  lessonSpeaker?: string;
  reducedMotion: boolean;
  pauseLesson: () => void;
  playNarration: () => void;
  autoPlay: boolean;
  lessonPaused: boolean;
}) {
  const { language } = useInterfaceLanguage();
  const ui = (key: keyof typeof content.ui) => content.ui[key][language];
  const [queue, setQueue] = useState<Command[]>([]);
  const [custom, setCustom] = useState(false);
  const [sample, setSample] = useState(0);
  const [running, setRunning] = useState(false);
  const [nextAuto, setNextAuto] = useState(0);
  const [automaticRun, setAutomaticRun] = useState(false);
  const paused = useRef(lessonPaused);
  useEffect(() => {
    paused.current = lessonPaused;
  }, [lessonPaused]);
  const [room, setRoom] = useState<WorldState>();
  const [step, setStep] = useState(-1);
  const [pictureLoaded, setPictureLoaded] = useState(false);
  const [prediction, setPrediction] = useState<boolean>();
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState<Status>("ready");
  const selected = demoFaces[sample];
  const steps = custom ? queue : commands;

  useEffect(() => {
    if (!running) return;
    const world = new World();
    world.setup({
      characters: labCast(0),
      objects: [{ id: "face-card", asset: "face-card", at: FACE_CARD }],
    });
    let active = -1;
    let frame = 0;
    let previousTime: number | undefined;
    let elapsed = 0;
    let loaded = false;
    let handledCard = false;
    let answer: boolean | undefined;
    let verified = false;
    const duration = reducedMotion ? 1100 : travelTime;
    const stepTime = reducedMotion ? 1100 : travelTime + 560;
    const arrive = (command: Command): Status | undefined => {
      switch (command) {
        case "loadFace":
          loaded = true;
          setPictureLoaded(true);
          break;
        case "runModel":
          if (!loaded) return "needPicture";
          answer = compareDemoFace(selected);
          setPrediction(answer);
          break;
        case "checkFace":
          if (answer === undefined) return "needModel";
          verified = true;
          setChecked(true);
          break;
      }
    };
    const tick = (now: number) => {
      const delta =
        previousTime === undefined ? 0 : Math.min(now - previousTime, 60);
      previousTime = now;
      if (automaticRun && paused.current) {
        frame = requestAnimationFrame(tick);
        return;
      }
      elapsed += delta;
      world.tick(delta);
      if (active >= 0 && !handledCard && elapsed >= duration) {
        handledCard = true;
        if (steps[active] === "loadFace") {
          world.perform({
            target: "student",
            name: "pick_up",
            args: { object: "face-card", duration: reducedMotion ? 0 : 380 },
          });
        } else if (steps[active] === "runModel" && loaded) {
          world.perform({
            target: "student",
            name: "place",
            args: {
              object: "face-card",
              to: FACE_TRAY,
              duration: reducedMotion ? 0 : 440,
            },
          });
        }
      }
      if (active < 0 || elapsed >= stepTime) {
        const failure = active < 0 ? undefined : arrive(steps[active]);
        if (failure || active + 1 >= steps.length) {
          setRoom(world.snapshot());
          setStatus(failure ?? (verified ? "finished" : "incomplete"));
          setRunning(false);
          return;
        }
        active += 1;
        elapsed = 0;
        handledCard = false;
        setStep(active);
        const target = labCast(commands.indexOf(steps[active]))[1].at;
        world.perform({
          target: "student",
          name: loaded && steps[active] === "runModel" ? "carry" : "walk",
          args: { to: target, duration },
        });
      }
      setRoom(world.snapshot());
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [steps, reducedMotion, running, selected, automaticRun]);

  function clearResult() {
    setRoom(undefined);
    setStep(-1);
    setPictureLoaded(false);
    setPrediction(undefined);
    setChecked(false);
    setStatus("ready");
  }

  useEffect(() => {
    if (
      !autoPlay ||
      lessonPaused ||
      custom ||
      running ||
      nextAuto >= demoFaces.length
    )
      return;
    const timer = window.setTimeout(
      () => {
        clearResult();
        setSample(nextAuto);
        setNextAuto(nextAuto + 1);
        setAutomaticRun(true);
        setRunning(true);
      },
      nextAuto === 0 ? 450 : 900,
    );
    return () => window.clearTimeout(timer);
  }, [autoPlay, custom, lessonPaused, nextAuto, running]);

  function takeControl() {
    pauseLesson();
    setNextAuto(demoFaces.length);
    setAutomaticRun(false);
  }

  function startRun() {
    if (custom) takeControl();
    else {
      setNextAuto(demoFaces.length);
      setAutomaticRun(true);
      playNarration();
    }
    clearResult();
    setRunning(true);
  }

  const activeCommand = steps[step];
  const station = activeCommand
    ? commands.indexOf(activeCommand)
    : lessonStation;
  return (
    <div className="ai-lab digit-lab">
      <div className="ai-lab-room digit-lab-room">
        <p
          className="digit-lab-status"
          role="status"
          data-result={
            !running && checked ? (prediction ? "right" : "wrong") : undefined
          }
        >
          {running && activeCommand ? (
            ui(stepExplanations[station])
          ) : checked ? (
            <>
              <span aria-hidden="true">{prediction ? "✓" : "×"} </span>
              {ui(prediction ? "faceConfirmed" : "faceWarning")}
            </>
          ) : (
            ui(status)
          )}
        </p>
        {!custom && (
          <div className="face-lab-start">
            <button
              type="button"
              className="primary"
              disabled={running}
              onClick={startRun}
            >
              {ui(running ? "demoRunning" : "guidedRun")}
            </button>
          </div>
        )}
        <AILabFloor
          actorLabels={{ teacher: ui("teacher"), student: ui("student") }}
          world={room ?? lessonWorld}
          station={station}
          topic="face"
          cameraFace={selected}
          comparison={prediction}
          unlocked={checked ? prediction : undefined}
          stationLabels={[ui("camera"), ui("screenCompare"), ui("actual")]}
          speaker={room ? undefined : lessonSpeaker}
          reducedMotion={reducedMotion}
        />
        <div
          className="digit-lab-readout"
          dir={language === "ur" ? "rtl" : "ltr"}
        >
          <div>
            <strong>{ui("cameraFace")}</strong>
            <svg viewBox="0 0 64 64" role="img" aria-label={ui("pictureLabel")}>
              <DemoFace face={selected} />
            </svg>
            <p>{ui(sample === 0 ? "savedFace" : "visitorFace")}</p>
            <button
              type="button"
              disabled={custom && running}
              onClick={() => {
                clearResult();
                setSample((index) => (index + 1) % demoFaces.length);
                if (custom) {
                  takeControl();
                } else {
                  setNextAuto(demoFaces.length);
                  setAutomaticRun(false);
                  setRunning(true);
                }
              }}
            >
              {ui("sample")}
            </button>
          </div>
          <div>
            <strong>{ui("answer")}</strong>
            <div className="face-comparison">
              <figure>
                <svg viewBox="0 0 64 64" aria-hidden="true">
                  <DemoFace face={demoFaces[0]} markers={pictureLoaded} />
                </svg>
                <figcaption>{ui("savedFace")}</figcaption>
              </figure>
              <figure>
                <svg viewBox="0 0 64 64" aria-hidden="true">
                  <DemoFace face={selected} markers={pictureLoaded} />
                </svg>
                <figcaption>{ui("camera")}</figcaption>
              </figure>
            </div>
            <output>
              {prediction === undefined
                ? ui("waitForComparison")
                : ui(prediction ? "similar" : "different")}
            </output>
          </div>
          <div>
            <strong>{ui("actual")}</strong>
            <output>
              {checked
                ? ui(prediction ? "unlocked" : "locked")
                : ui("waitForDecision")}
            </output>
            {checked && <p>{ui(prediction ? "match" : "mismatch")}</p>}
          </div>
        </div>
      </div>
      <section
        className="ai-lab-board digit-lab-board"
        dir={language === "ur" ? "rtl" : "ltr"}
      >
        <h2>{ui(custom ? "buildRun" : "guidedRun")}</h2>
        <p>{ui(custom ? "runInstructions" : "guidedIntro")}</p>
        {custom && (
          <div className="digit-lab-palette">
            {commands.map((command) => (
              <button
                type="button"
                key={command}
                disabled={running || queue.includes(command)}
                onClick={() => {
                  takeControl();
                  clearResult();
                  setQueue((items) => [...items, command]);
                }}
              >
                + {ui(command)}
              </button>
            ))}
          </div>
        )}
        <h3>{ui("runOrder")}</h3>
        {custom && queue.length === 0 && <p>{ui("emptyRun")}</p>}
        <ol>
          {steps.map((command, i) => (
            <li
              key={command}
              aria-current={running && i === step ? "step" : undefined}
              data-complete={i < step || (checked && i === step)}
            >
              <span className="ai-lab-number">{i + 1}</span>
              <div>
                <strong>{ui(command)}</strong>
                {!custom && <p>{ui(stepExplanations[i])}</p>}
              </div>
              {custom && (
                <button
                  type="button"
                  disabled={running}
                  aria-label={`${ui("removeStep")} ${ui(command)}`}
                  onClick={() => {
                    clearResult();
                    setQueue((items) =>
                      items.filter((item) => item !== command),
                    );
                  }}
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ol>
        {custom && (
          <button
            className="primary digit-lab-run"
            disabled={running || steps.length === 0}
            type="button"
            onClick={startRun}
          >
            {ui(running ? "demoRunning" : "runSteps")}
          </button>
        )}
        <button
          className="face-lab-mode"
          type="button"
          disabled={running}
          onClick={() => {
            takeControl();
            clearResult();
            setCustom((value) => !value);
          }}
        >
          {ui(custom ? "showGuided" : "showOwnSteps")}
        </button>
        <p className="digit-lab-limit">{ui("digitLimit")}</p>
      </section>
    </div>
  );
}
