import { useEffect, useState } from "react";
import { ObjectArt } from "@learnai/stage/classroom";
import type { Runtime } from "./runtime";
import { text as t } from "./runtime";
import { queries, trainingExamples } from "./lab";
const objectKinds = ["usb-new-a", "usb-new-b", "mouse"];
export function Explore({ runtime }: { runtime: Runtime }) {
  const [chosen, setChosen] = useState(2),
    [guess, setGuess] = useState(""),
    [taught, setTaught] = useState(false);
  useEffect(() => {
    runtime.lab.modelAction({ type: "query", features: queries[2] });
  }, [runtime]);
  const state = runtime.lab.snapshot().model;
  const dispatch = runtime.lab.modelAction.bind(runtime.lab);
  const result = state.prediction;
  const name = (value: string) =>
    t(
      value === "unknown"
        ? "lab.unknown"
        : value === "mouse"
          ? "lab.known.mouse"
          : "lab.known.usb",
    );
  return (
    <section
      className="explore simple-practice"
      aria-labelledby="explore-title"
    >
      <div className="explore-heading">
        <span className="eyebrow">{t("panel.ai")}</span>
        <h2 id="explore-title">{t("lab.title")}</h2>
        <p>{t("lab.description")}</p>
      </div>
      <div className="known-examples">
        <h3>{t("lab.step.one")}</h3>
        <div className="known-pictures">
          {state.examples.length === 0 ? (
            <p>{t("lab.noexamples")}</p>
          ) : (
            state.examples.map((e) => (
              <div key={e.id}>
                <svg viewBox="-42 -34 84 68" aria-hidden="true">
                  <ObjectArt
                    kind={e.label === "mouse" ? "mouse" : "usb-" + e.id}
                  />
                </svg>
                <span>{name(e.label)}</span>
              </div>
            ))
          )}
        </div>
      </div>
      <div className="simple-practice-grid">
        <div>
          <fieldset className="picture-choice">
            <legend>{t("lab.step.two")}</legend>
            <div>
              {objectKinds.map((kind, i) => (
                <button
                  key={kind}
                  type="button"
                  data-query={i}
                  aria-pressed={chosen === i}
                  onClick={() => {
                    runtime.audio.stop();
                    setChosen(i);
                    setGuess("");
                    setTaught(false);
                    dispatch({ type: "query", features: queries[i] });
                  }}
                >
                  <svg viewBox="-45 -38 90 76" aria-hidden="true">
                    <ObjectArt kind={kind} />
                  </svg>
                  <span>
                    {t(["stage.newa", "stage.newb", "lab.known.mouse"][i])}
                  </span>
                  <small>
                    {t(
                      [
                        "lab.material.metal",
                        "lab.material.plastic",
                        "lab.material.mouse",
                      ][i],
                    )}
                  </small>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="guess-choice">
            <legend>{t("lab.step.three")}</legend>
            <div>
              {["usb", "mouse", "unknown"].map((value) => (
                <button
                  type="button"
                  key={value}
                  data-guess={value}
                  aria-pressed={guess === value}
                  onClick={() => setGuess(value)}
                >
                  {name(value)}
                </button>
              ))}
            </div>
          </fieldset>
          <button
            type="button"
            className="primary"
            data-control="predict"
            disabled={!guess}
            onClick={() => {
              setTaught(false);
              dispatch({ type: "test" });
              const result = runtime.lab.snapshot().model.prediction;
              if (result)
                runtime.audio.playReaction(
                  "reaction." + result.label,
                  runtime.player.getState().lang,
                );
            }}
          >
            {t("lab.test")}
            <span aria-hidden="true">→</span>
          </button>
        </div>
        <div
          className="robo-answer"
          role="status"
          data-result={result?.label ?? "none"}
        >
          <svg viewBox="0 0 150 100" aria-hidden="true">
            <path d="M75 21V8" stroke="#427780" strokeWidth="4" />
            <circle cx="75" cy="7" r="5" fill="#d3b063" />
            <rect
              x="26"
              y="22"
              width="98"
              height="66"
              rx="23"
              fill="#b7d6cb"
              stroke="#477780"
              strokeWidth="3"
            />
            <rect x="39" y="34" width="72" height="34" rx="12" fill="#274c56" />
            <circle cx="59" cy="50" r="5" fill="#b4e3cd" />
            <circle cx="91" cy="50" r="5" fill="#b4e3cd" />
            <path
              d={
                runtime.audio.isSpeaking()
                  ? "M68 74Q75 72 82 74Q82 83 75 83Q68 83 68 74Z"
                  : "M66 76Q75 82 84 76"
              }
              stroke="#4d7f7d"
              strokeWidth="3"
              fill="none"
            />
          </svg>
          <span className="eyebrow">{t("lab.result")}</span>
          <strong>
            {result
              ? name(result.label)
              : t(taught ? "lab.afterteach" : "lab.none")}
          </strong>
          {result && (
            <>
              <p>{t("lab.why." + result.label)}</p>
              <small>
                {t(guess === result.label ? "lab.match" : "lab.mismatch")}
              </small>
            </>
          )}
          {result?.label === "unknown" && (
            <button
              type="button"
              data-control="teach-example"
              onClick={() => {
                runtime.audio.stop();
                dispatch({
                  type: "teach",
                  example: {
                    id: "shown-" + chosen,
                    label: chosen === 2 ? "mouse" : "usb",
                    features: queries[chosen],
                  },
                });
                setTaught(true);
              }}
            >
              {t(chosen === 2 ? "lab.teach.mouse" : "lab.teach.usb")}
            </button>
          )}
          {result?.label === "mouse" && (
            <span className="learned-badge">
              <span aria-hidden="true">✓</span>
              {t("lab.learned")}
            </span>
          )}
        </div>
      </div>
      <div className="practice-footer">
        <p>{t("lab.step.note")}</p>
        <button
          type="button"
          onClick={() => {
            dispatch({ type: "reset" });
            for (const example of trainingExamples)
              dispatch({ type: "teach", example });
            dispatch({ type: "query", features: queries[2] });
            setChosen(2);
            setGuess("");
            setTaught(false);
          }}
        >
          {t("lab.again")}
        </button>
      </div>
      <small className="practice-note">{t("lab.teacher.note")}</small>
    </section>
  );
}
