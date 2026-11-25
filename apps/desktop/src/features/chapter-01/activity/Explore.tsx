// Explore implementation. Owner: Majid.
import { useEffect, useRef, useState } from "react";
import { ObjectArt } from "@learnai/stage/classroom";
import { Mouth } from "@learnai/stage/mouth";
import type { Label } from "@learnai/widgets-sim/recognizer";
import { text, type Runtime } from "../../../runtime";
import "./activity.css";
import { LiveEvidence } from "./LiveEvidence";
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
    [bankOpen, setBankOpen] = useState(true);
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
    if (action.type === "mission" || action.type === "restart")
      setBankOpen(
        action.type === "mission" ? action.number === 0 : session.mission === 0,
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
  return (
    <section className="challenge-workspace" aria-labelledby="explore-title">
      <header className="challenge-heading">
        <div>
          <span className="eyebrow">{t("challenge.eyebrow")}</span>
          <h2 id="explore-title" ref={title} tabIndex={-1}>
            {t("challenge.title")}
          </h2>
          <p>{t("challenge.subtitle")}</p>
        </div>
        <span className="challenge-progress">
          {session.completed.length + " / 4"}
          <small>{t("challenge.finished")}</small>
        </span>
      </header>
      <nav className="mission-rail" aria-label={t("challenge.navigation")}>
        {[0, 1, 2, 3].map((i) => (
          <button
            type="button"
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
            <strong>{t("challenge.mission." + i + ".title")}</strong>
          </button>
        ))}
      </nav>
      <div className="mission-intro">
        <span className="mission-number">
          {String(session.mission + 1).padStart(2, "0")}
        </span>
        <div>
          <h3>{t("challenge.mission." + session.mission + ".heading")}</h3>
          <p>{t("challenge.mission." + session.mission + ".body")}</p>
        </div>
      </div>
      <p className="challenge-next-step" role="status">
        {done
          ? t("challenge.complete")
          : t("challenge.nextstep") +
            " " +
            t(criteria.find((c) => !c.done)?.key ?? "challenge.keeptrying")}
      </p>
      <div className="challenge-layout">
        <div className="challenge-main">
          <section className="evidence-tray">
            <div className="tray-heading">
              <h3>
                {t("challenge.examples")}
                <span>{session.model.examples.length}</span>
              </h3>
              {(session.mission === 0 || session.mission === 3) && (
                <button
                  type="button"
                  onClick={() => setBankOpen(!bankOpen)}
                  aria-expanded={bankOpen}
                >
                  {t(bankOpen ? "challenge.closebank" : "challenge.openbank")}
                </button>
              )}
            </div>
            {session.model.examples.length === 0 ? (
              <p className="evidence-empty">{t("challenge.empty")}</p>
            ) : (
              <div className="editable-examples">
                {session.model.examples.map((e) => {
                  const picture = teachingPictures.find((p) => p.id === e.id);
                  return (
                    <article key={e.id} data-example={e.id}>
                      <PictureArt art={picture?.art ?? "usb-metal"} />
                      <span>{t(picture?.title ?? "stage.usb")}</span>
                      {session.mission === 1 ? (
                        <label>
                          <span className="sr-only">{t("challenge.name")}</span>
                          <select
                            aria-label={
                              t("challenge.name") +
                              " " +
                              t(picture?.title ?? "stage.usb")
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
                        </label>
                      ) : (
                        <strong>{answerName(e.label)}</strong>
                      )}
                      {(session.mission === 0 || session.mission === 3) && (
                        <button
                          type="button"
                          className="remove-example"
                          aria-label={
                            t("challenge.remove") +
                            " " +
                            t(picture?.title ?? "stage.usb")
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
            {session.mission === 1 && !session.mistake && (
              <p className="context-note">{t("challenge.runfirst")}</p>
            )}
            {session.mission === 2 && (
              <div className="coverage-controls">
                <button
                  type="button"
                  data-control="remove-mouse"
                  disabled={session.coverage !== 1}
                  onClick={() => send({ type: "coverage-remove" })}
                >
                  {t("challenge.removemouse")}
                </button>
                <button
                  type="button"
                  data-control="restore-mouse"
                  disabled={session.coverage !== 3}
                  onClick={() => send({ type: "coverage-restore" })}
                >
                  {t("challenge.restoremouse")}
                </button>
              </div>
            )}
          </section>
          {bankOpen && (session.mission === 0 || session.mission === 3) && (
            <section className="teaching-bank">
              <h3>{t("challenge.pickexample")}</h3>
              <div className="teaching-pictures">
                {teachingPictures.map((p) => (
                  <button
                    type="button"
                    key={p.id}
                    data-teaching={p.id}
                    aria-pressed={teachingId === p.id}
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
              <div className="name-and-teach">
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
                  type="button"
                  data-control="add-example"
                  onClick={() =>
                    send({
                      type: "teach",
                      id: teachingId,
                      label: teachingLabel,
                    })
                  }
                >
                  {t("challenge.showexample")}
                  <span aria-hidden="true">＋</span>
                </button>
              </div>
            </section>
          )}
          <section className="test-bench">
            <h3>{t("challenge.testobjects")}</h3>
            <div className="challenge-objects">
              {objects.map((p, i) => {
                const trial = latest.find((r) => r.object === p.id);
                return (
                  <button
                    type="button"
                    key={p.id}
                    data-test-object={p.id}
                    aria-pressed={session.chosen === p.id}
                    onClick={() => send({ type: "choose", id: p.id })}
                  >
                    <PictureArt art={p.art} />
                    <span>{t(p.title)}</span>
                    {session.mission === 3 && (
                      <small>
                        {trial
                          ? trial.predicted === trial.truth
                            ? "✓ " + t("challenge.named")
                            : "! " + t("challenge.needs_example")
                          : String(i + 1) + " / 5"}
                      </small>
                    )}
                  </button>
                );
              })}
            </div>
            <fieldset className="guess-choice">
              <legend>{t("challenge.guess")}</legend>
              <div>
                {(["usb", "mouse", "unknown"] as Answer[]).map((a) => (
                  <button
                    type="button"
                    key={a}
                    data-guess={a}
                    aria-pressed={session.guess === a}
                    onClick={() => send({ type: "guess", answer: a })}
                  >
                    {answerName(a)}
                  </button>
                ))}
              </div>
            </fieldset>
            <p className="test-instruction" role="status">
              {t(
                !session.guess
                  ? "challenge.selectguess"
                  : !lastTrial
                    ? "challenge.pressask"
                    : nextObject
                      ? "challenge.continuetest"
                      : done
                        ? "challenge.complete"
                        : "challenge.checkgoals",
              )}
            </p>
            <button
              type="button"
              className="primary challenge-run"
              data-control="predict"
              disabled={!session.guess}
              onClick={() => send({ type: "run" })}
            >
              {t("lab.test")}
              <span aria-hidden="true">→</span>
            </button>
            {nextObject && (
              <button
                type="button"
                data-control="next-object"
                disabled={!lastTrial}
                onClick={() => send({ type: "next-object" })}
              >
                {t("challenge.nextobject")} →
              </button>
            )}
          </section>
        </div>
        <aside className="challenge-sidebar">
          <LiveEvidence
            model={session.model}
            lang={runtime.player.getState().lang}
          />
          <section className="mission-goals">
            <span className="eyebrow">{t("challenge.goals")}</span>
            {criteria.map((c) => (
              <div key={c.key} data-complete={String(c.done)}>
                <span aria-hidden="true">{c.done ? "✓" : "○"}</span>
                {t(c.key)}
              </div>
            ))}
          </section>
          <section
            className="challenge-answer"
            role="status"
            data-result={result?.label ?? "none"}
          >
            <svg
              className="robo-avatar"
              viewBox="0 0 150 100"
              aria-hidden="true"
            >
              <path d="M75 20V8" stroke="#427780" strokeWidth="4" />
              <circle cx="75" cy="7" r="5" fill="#d3b063" />
              <rect
                x="25"
                y="21"
                width="100"
                height="67"
                rx="23"
                fill="#b7d6cb"
                stroke="#477780"
                strokeWidth="3"
              />
              <rect
                x="38"
                y="33"
                width="74"
                height="31"
                rx="12"
                fill="#274c56"
              />
              <circle cx="59" cy="48" r="5" fill="#b4e3cd" />
              <circle cx="91" cy="48" r="5" fill="#b4e3cd" />
              <g transform="translate(75 55)">
                <Mouth
                  robot
                  pose={
                    runtime.audio.speaker() === "robot"
                      ? runtime.audio.mouthPose()
                      : "rest"
                  }
                />
              </g>
            </svg>
            <span className="eyebrow">{t("lab.result")}</span>
            <strong>
              {result ? answerName(result.label) : t("challenge.waiting")}
            </strong>
            {result && (
              <>
                <p>
                  {t(
                    lastTrial?.predicted === lastTrial?.truth
                      ? "challenge.namedright"
                      : "challenge.needshelp",
                  )}
                </p>
                <small>
                  {t(
                    lastTrial?.guess === result.label
                      ? "lab.match"
                      : "lab.mismatch",
                  )}
                </small>
                {nearest && (
                  <div className="nearest-example">
                    <PictureArt art={nearest.art} />
                    <span>
                      {t("challenge.lookedlike")}
                      <b>{t(nearest.title)}</b>
                    </span>
                  </div>
                )}
              </>
            )}
          </section>
          {session.mission === 1 && session.mistake && (
            <div className="before-after">
              <h4>{t("challenge.compare")}</h4>
              <div>
                <span>{t("challenge.before")}</span>
                <strong>{answerName(session.mistake.predicted)}</strong>
              </div>
              <div>
                <span>{t("challenge.after")}</span>
                <strong>
                  {fixed && result ? answerName(result.label) : "—"}
                </strong>
              </div>
            </div>
          )}
          {session.mission === 3 && (
            <section className="score-card">
              <span className="eyebrow">{t("challenge.testscore")}</span>
              <strong>{score.correct + " / " + score.total}</strong>
              <p>{t("challenge.modelscore")}</p>
              <small>
                {t("challenge.agreement") +
                  " " +
                  score.agreement +
                  " / " +
                  score.total}
              </small>
              <div className="test-progress">
                <i style={{ width: (score.total / 5) * 100 + "%" }} />
              </div>
              <span>{score.total + " / 5 " + t("challenge.tested")}</span>
              {session.rounds.length > 0 && (
                <p className="previous-round">
                  {t("challenge.firstscore") +
                    " " +
                    session.rounds[0].correct +
                    " / " +
                    session.rounds[0].total}
                </p>
              )}
              {score.total === 5 && score.correct < 5 && (
                <button type="button" onClick={() => setBankOpen(true)}>
                  {t("challenge.improvebutton")}
                </button>
              )}
              {score.total === 5 && score.correct === 5 && (
                <p className="challenge-success">{t("challenge.allcorrect")}</p>
              )}
            </section>
          )}
        </aside>
      </div>
      <footer className="challenge-footer">
        <div>
          <strong>
            {done
              ? t(
                  session.mission === 3
                    ? "challenge.finalcomplete"
                    : "challenge.complete",
                )
              : t("challenge.nextstep") +
                " " +
                t(criteria.find((c) => !c.done)?.key ?? "challenge.keeptrying")}
          </strong>
          <small>{t("challenge.local")}</small>
        </div>
        <div>
          <button type="button" onClick={() => send({ type: "restart" })}>
            {t("challenge.restart")}
          </button>
          {session.mission < 3 && (
            <button
              type="button"
              className="primary"
              data-control="next-mission"
              disabled={!done}
              onClick={() =>
                send({ type: "mission", number: session.mission + 1 })
              }
            >
              {t("challenge.next")}
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </footer>
    </section>
  );
}
