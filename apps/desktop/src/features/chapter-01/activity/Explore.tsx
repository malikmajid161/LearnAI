// Explore implementation. Owner: Majid.
import { useEffect, useRef, useState } from "react";
import { ObjectArt } from "@learnai/stage/classroom";
import type { Label } from "@learnai/widgets-sim/recognizer";
import { text, type Runtime } from "../../../runtime";
import "./activity.css";
import dictionary from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/interface.json";
import { useInterfaceLanguage } from "../../../InterfaceLanguage";
import {
  canEdit,
  createPractice,
  currentTrials,
  practiceAction,
  roundScore,
  teachingPictures,
  testPictures,
  type Answer,
  type PracticeAction,
  type Practice,
} from "./practice";
/** Picture Art at this module boundary. */
function PictureArt({ art }: { art: string }) {
  return (
    <svg viewBox="-45 -38 90 76" aria-hidden="true">
      <ObjectArt kind={art} />
    </svg>
  );
}

/** Explore at this module boundary. */
export function Explore({
  runtime,
  initialPractice,
  onPracticeChange,
}: {
  runtime: Runtime;
  initialPractice?: Practice | null;
  onPracticeChange?: (practice: Practice) => void;
}) {
  const { language } = useInterfaceLanguage();
  const ui = (key: string) =>
    dictionary[key as keyof typeof dictionary][language];
  const t = (key: string) => text(key, runtime.player.getState().lang);
  const answerName = (answer: Answer) =>
    t(
      answer === "unknown"
        ? "lab.unknown"
        : answer === "mouse"
          ? "lab.known.mouse"
          : "lab.known.usb",
    );
  const title = useRef<HTMLHeadingElement>(null);
  const [session, setSession] = useState(
      () => initialPractice ?? createPractice(),
    ),
    [teachingId, setTeachingId] = useState("metal"),
    [teachingLabel, setTeachingLabel] = useState<Label>("usb"),
    [dragging, setDragging] = useState(false);
  useEffect(() => {
    onPracticeChange?.(session);
  }, [session, onPracticeChange]);
  useEffect(() => {
    title.current?.focus();
    title.current?.scrollIntoView?.({ block: "start", behavior: "smooth" });
  }, [session.mission]);
  const send = (action: PracticeAction) => {
    runtime.audio.stop();
    const next = practiceAction(session, action);
    setSession(next);
    if (action.type === "run" && next.model.prediction)
      runtime.audio.playReaction(
        "reaction." + next.model.prediction.label,
        runtime.player.getState().lang,
      );
  };
  const result = session.model.prediction,
    score = roundScore(session),
    latest = currentTrials(session);
  const named = session.model.examples.filter(
    (e) => teachingPictures.find((p) => p.id === e.id)?.label === e.label,
  );
  const fixed =
    session.model.examples.find((e) => e.id === session.corruptId)?.label ===
    "usb";
  const criteria =
    session.mission === 0
      ? [
          {
            key: "challenge.goal.usbs",
            done: named.filter((e) => e.label === "usb").length >= 2,
          },
          {
            key: "challenge.goal.mouse",
            done: named.some((e) => e.label === "mouse"),
          },
          {
            key: "challenge.goal.testboth",
            done: [testPictures[0].id, testPictures[2].id].every((id) =>
              latest.some((t) => t.object === id && t.predicted === t.truth),
            ),
          },
        ]
      : session.mission === 1
        ? [
            { key: "challenge.goal.observe", done: !!session.mistake },
            { key: "challenge.goal.repair", done: !!session.mistake && fixed },
            {
              key: "challenge.goal.retest",
              done:
                !!session.mistake &&
                fixed &&
                latest.some((t) => t.predicted === t.truth),
            },
          ]
        : session.mission === 2
          ? [
              { key: "challenge.goal.before", done: session.coverage >= 1 },
              { key: "challenge.goal.without", done: session.coverage >= 3 },
              { key: "challenge.goal.restore", done: session.coverage >= 5 },
            ]
          : [
              { key: "challenge.goal.five", done: score.total === 5 },
              {
                key: "challenge.goal.improve",
                done: score.total === 5 && score.correct === 5,
              },
            ];
  const objects =
    session.mission === 0
      ? [testPictures[0], testPictures[2]]
      : session.mission === 1
        ? [testPictures[0]]
        : session.mission === 2
          ? [testPictures[2]]
          : testPictures;
  const done = session.completed.includes(session.mission);
  const nextObject =
    (session.mission === 0 || session.mission === 3) &&
    objects.some((p) => !latest.some((trial) => trial.object === p.id));
  const nearest = result?.nearestId
    ? teachingPictures.find((p) => p.id === result.nearestId)
    : null;
  const lastTrial = [...session.trials]
    .reverse()
    .find((r) => r.version === session.version && r.object === session.chosen);

  const selectedPicture = teachingPictures.find((p) => p.id === teachingId)!;
  const chosenPicture = testPictures.find((p) => p.id === session.chosen)!;
  const addExample = () =>
    send({ type: "teach", id: teachingId, label: teachingLabel });
  const task = criteria.find((c) => !c.done);
  return (
    <section
      className="challenge-workspace discovery-activity"
      aria-labelledby="explore-title"
      dir={language === "ur" ? "rtl" : "ltr"}
    >
      <header className="challenge-heading">
        <div>
          <span className="eyebrow">{t("challenge.eyebrow")}</span>
          <h2 id="explore-title" ref={title} tabIndex={-1}>
            {ui("activityTitle")}
          </h2>
          <p>{ui("activityIntro")}</p>
        </div>
        <span className="challenge-progress">
          {session.completed.length} / 4
        </span>
      </header>
      <nav className="mission-rail" aria-label={t("challenge.navigation")}>
        {[0, 1, 2, 3].map((i) => (
          <button
            key={i}
            data-mission={i}
            disabled={i > 0 && !session.completed.includes(i - 1)}
            aria-current={session.mission === i ? "step" : undefined}
            onClick={() => send({ type: "mission", number: i })}
          >
            <span>
              {session.completed.includes(i)
                ? "✓"
                : String(i + 1).padStart(2, "0")}
            </span>
            <strong>{ui(`activityMission${i}`)}</strong>
          </button>
        ))}
      </nav>
      <div className="discovery-mission">
        <span>{String(session.mission + 1).padStart(2, "0")}</span>
        <div>
          <h3>{ui(`activityMission${session.mission}`)}</h3>
          <p>{ui(`activityGoal${session.mission}`)}</p>
        </div>
      </div>
      <div className="discovery-lab-grid">
        <section className="discovery-evidence">
          <header>
            <h3>{ui("activityTeach")}</h3>
            <span>{session.model.examples.length}</span>
          </header>
          {(session.mission === 0 || session.mission === 3) && (
            <>
              <div className="discovery-palette teaching-pictures">
                {teachingPictures.map((p) => (
                  <button
                    key={p.id}
                    data-teaching={p.id}
                    aria-pressed={teachingId === p.id}
                    draggable
                    onDragEnd={() => setDragging(false)}
                    onDragStart={(event) => {
                      setDragging(true);
                      event.dataTransfer.effectAllowed = "copy";
                      setTeachingId(p.id);
                      setTeachingLabel(p.label);
                      event.dataTransfer.setData("text/plain", p.id);
                    }}
                    onClick={() => {
                      setTeachingId(p.id);
                      setTeachingLabel(p.label);
                    }}
                  >
                    <PictureArt art={p.art} />
                    <span>{t(p.title)}</span>
                  </button>
                ))}
              </div>
              <div className="discovery-name-row">
                <label>
                  {t("challenge.name")}
                  <select
                    value={teachingLabel}
                    onChange={(e) => setTeachingLabel(e.target.value as Label)}
                  >
                    <option value="usb">{answerName("usb")}</option>
                    <option value="mouse">{answerName("mouse")}</option>
                  </select>
                </label>
                <button
                  className="primary"
                  data-control="add-example"
                  onClick={addExample}
                >
                  {ui("activityAdd")} +
                </button>
              </div>
            </>
          )}
          <div
            className="discovery-dropzone"
            data-dragging={dragging}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "copy";
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const picture = teachingPictures.find(
                (p) => p.id === e.dataTransfer.getData("text/plain"),
              );
              if (picture)
                send({
                  type: "teach",
                  id: picture.id,
                  label:
                    picture.id === selectedPicture.id
                      ? teachingLabel
                      : picture.label,
                });
            }}
          >
            <h4>{ui("activityExamples")}</h4>
            {!session.model.examples.length ? (
              <p>{ui("activityDrag")}</p>
            ) : (
              <div className="editable-examples">
                {session.model.examples.map((e) => {
                  const p = teachingPictures.find((p) => p.id === e.id);
                  return (
                    <article key={e.id} data-example={e.id}>
                      <PictureArt art={p?.art ?? "usb-metal"} />
                      <span>{t(p?.title ?? "stage.usb")}</span>
                      {session.mission === 1 ? (
                        <select
                          aria-label={
                            t("challenge.name") +
                            " " +
                            t(p?.title ?? "stage.usb")
                          }
                          disabled={!canEdit(session)}
                          value={e.label}
                          onChange={(event) =>
                            send({
                              type: "relabel",
                              id: e.id,
                              label: event.target.value as Label,
                            })
                          }
                        >
                          <option value="usb">{answerName("usb")}</option>
                          <option value="mouse">{answerName("mouse")}</option>
                        </select>
                      ) : (
                        <strong>{answerName(e.label)}</strong>
                      )}
                      {(session.mission === 0 || session.mission === 3) && (
                        <button
                          aria-label={
                            ui("activityRemove") +
                            " " +
                            t(p?.title ?? "stage.usb")
                          }
                          onClick={() => send({ type: "remove", id: e.id })}
                        >
                          ×
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
          {session.mission === 1 && !session.mistake && (
            <p className="discovery-tip">{t("challenge.runfirst")}</p>
          )}
          {session.mission === 2 && (
            <div className="coverage-controls">
              <button
                data-control="remove-mouse"
                disabled={session.coverage !== 1}
                onClick={() => send({ type: "coverage-remove" })}
              >
                {t("challenge.removemouse")}
              </button>
              <button
                data-control="restore-mouse"
                disabled={session.coverage !== 3}
                onClick={() => send({ type: "coverage-restore" })}
              >
                {t("challenge.restoremouse")}
              </button>
            </div>
          )}
        </section>
        <section className="discovery-test">
          <h3>{ui("activityPredict")}</h3>
          <div className="discovery-test-object">
            <PictureArt art={chosenPicture.art} />
            <div>
              <span>{ui("activityNew")}</span>
              <strong>{t(chosenPicture.title)}</strong>
            </div>
          </div>
          {objects.length > 1 && (
            <div className="discovery-object-tabs">
              {objects.map((p) => (
                <button
                  key={p.id}
                  data-test-object={p.id}
                  aria-pressed={session.chosen === p.id}
                  onClick={() => send({ type: "choose", id: p.id })}
                >
                  <PictureArt art={p.art} />
                  <span>{t(p.title)}</span>
                </button>
              ))}
            </div>
          )}
          <fieldset className="discovery-prediction">
            <legend>{ui("activityGuess")}</legend>
            {(["usb", "mouse", "unknown"] as const).map((answer) => (
              <button
                key={answer}
                data-guess={answer}
                aria-pressed={session.guess === answer}
                onClick={() => send({ type: "guess", answer })}
              >
                {answerName(answer)}
              </button>
            ))}
          </fieldset>
          <button
            className="primary discovery-run"
            data-control="predict"
            disabled={!session.guess}
            onClick={() => send({ type: "run" })}
          >
            {ui("activityRun")} →
          </button>
          {
            <button
              data-control="next-object"
              disabled={!nextObject || !lastTrial}
              onClick={() => send({ type: "next-object" })}
            >
              {ui("activityNextObject")} →
            </button>
          }
          <div className="discovery-result" role="status">
            <span>{ui("activityInspect")}</span>
            {result ? (
              <>
                <strong>{answerName(result.label)}</strong>
                <p>
                  {ui(
                    session.guess === result.label
                      ? "activityMatch"
                      : "activityDifferent",
                  )}
                </p>
                {nearest && (
                  <small>
                    {ui("activityExamples")}: {t(nearest.title)}
                  </small>
                )}
              </>
            ) : (
              <p>{ui("activityEmptyResult")}</p>
            )}
          </div>
          <p className="discovery-limit">{ui("activityExplain")}</p>
          {session.mission === 3 && (
            <section className="score-card">
              <span>{t("challenge.testscore")}</span>
              <strong>{score.correct + " / " + score.total}</strong>
              <p>{t("challenge.modelscore")}</p>
              {score.total === 5 && score.correct < 5 && (
                <button
                  onClick={() =>
                    title.current?.scrollIntoView?.({
                      behavior: "smooth",
                      block: "start",
                    })
                  }
                >
                  {t("challenge.improvebutton")}
                </button>
              )}
              {score.total === 5 && score.correct === 5 && (
                <p>{t("challenge.allcorrect")}</p>
              )}
            </section>
          )}
        </section>
      </div>
      <footer className="challenge-footer">
        <div role="status">
          <strong>
            {done
              ? ui("activityReady")
              : task
                ? t(task.key)
                : t("challenge.keeptrying")}
          </strong>
        </div>
        <div>
          <button onClick={() => send({ type: "restart" })}>
            {ui("activityRestart")}
          </button>
          <button
            className="primary"
            data-control="next-mission"
            disabled={!done || session.mission === 3}
            onClick={() =>
              send({ type: "mission", number: session.mission + 1 })
            }
          >
            {ui("activityNextMission")} →
          </button>
        </div>
      </footer>
    </section>
  );
}
