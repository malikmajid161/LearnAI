// Player view implementation. Owner: Majid.
import { useEffect, useState, type ReactNode } from "react";
import type { Language, Player, Speed } from "../engine/index";

export const PLAYER_LABEL_IDS = [
  "control.back",
  "control.play",
  "control.pause",
  "control.next",
  "control.repeat",
  "control.hint",
  "control.retry",
  "speed.0.5",
  "speed.1",
  "speed.1.5",
  "speed.2",
  "lang.en",
  "lang.ur",
  "widget.error",
  "lesson.done",
] as const;
export type PlayerLabelId = (typeof PLAYER_LABEL_IDS)[number];
export type PlayerLabels = Record<PlayerLabelId, string>;
export interface PlayerViewProps {
  player: Player;
  labels: PlayerLabels;
  stage?: ReactNode;
  captionInStage?: boolean;
  onLanguageChange?: (language: Language) => void;
  activity?: ReactNode;
  status?: ReactNode;
  onHint?: () => void;
  reduceMotion?: boolean;
}
/** Player View at this module boundary. */
export function PlayerView({
  player,
  labels,
  stage,
  captionInStage = false,
  onLanguageChange,
  activity,
  status,
  onHint,
  reduceMotion = false,
}: PlayerViewProps) {
  const [state, setState] = useState(() => player.getState());
  useEffect(() => {
    const off = player.subscribe(setState);
    setState(player.getState());
    return off;
  }, [player]);
  const caption = (
    <p
      className="course-caption"
      data-role="caption"
      dir={state.lang === "ur" ? "rtl" : "ltr"}
      aria-live="polite"
    >
      {state.caption}
    </p>
  );
  return (
    <section
      data-role="player"
      data-phase={state.phase}
      data-reduce-motion={String(reduceMotion)}
    >
      <div data-role="beat-strip">
        {state.beatIds.map((id) => (
          <span
            key={id}
            data-beat-id={id}
            data-done={String(state.completedBeats.includes(id))}
            aria-current={id === state.beatId ? "step" : undefined}
            title={id}
          />
        ))}
      </div>
      <div data-role="stage" className="course-stage" dir="ltr">
        {stage}
        {captionInStage && caption}
      </div>
      {!captionInStage && caption}
      {status && <div data-role="narration-status">{status}</div>}
      <div data-role="activity">{activity}</div>
      {state.widgetError && (
        <div data-role="widget-error" role="alert">
          <span>{labels["widget.error"]}</span>
          <button
            type="button"
            data-control="retry"
            onClick={() => player.retryWidget()}
          >
            {labels["control.retry"]}
          </button>
        </div>
      )}
      {state.finished && (
        <p data-role="done" role="status">
          {labels["lesson.done"]}
        </p>
      )}
      <div data-role="controls" className="course-controls">
        <div className="transport-controls course-video-transport">
          <button
            type="button"
            data-control="back"
            disabled={!state.canBack}
            onClick={() => player.back()}
          >
            {labels["control.back"]}
          </button>
          <button
            type="button"
            data-control="play-pause"
            aria-pressed={state.paused}
            disabled={state.finished}
            onClick={() => (state.paused ? player.resume() : player.pause())}
          >
            {labels[state.paused ? "control.play" : "control.pause"]}
          </button>
          <button
            type="button"
            data-control="next"
            disabled={!state.canNext}
            onClick={() => player.next()}
          >
            {labels["control.next"]}
          </button>
          <button
            type="button"
            data-control="repeat"
            disabled={!state.canBack}
            onClick={() => player.repeat()}
          >
            {labels["control.repeat"]}
          </button>
          <button
            type="button"
            data-control="hint"
            disabled={!onHint}
            onClick={onHint}
          >
            {labels["control.hint"]}
          </button>
        </div>
        <div className="setting-controls">
          <label className="course-speed">
            {state.lang === "ur" ? "رفتار" : "Speed"}
            <select
              value={state.speed}
              onChange={(event) =>
                player.setSpeed(Number(event.target.value) as Speed)
              }
            >
              {([0.5, 1, 1.5, 2] as Speed[]).map((speed) => (
                <option value={speed} key={speed}>
                  {labels[`speed.${speed}`]}
                </option>
              ))}
            </select>
          </label>
          <div className="control-group">
            {(["en", "ur"] as Language[]).map((lang) => (
              <button
                type="button"
                key={lang}
                data-control="lang"
                data-lang={lang}
                aria-pressed={state.lang === lang}
                onClick={() => (onLanguageChange ?? player.setLang)(lang)}
              >
                {labels[`lang.${lang}`]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
