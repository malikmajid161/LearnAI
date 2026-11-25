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
/** Stage at this module boundary. */
function Stage({ state }: { state: StageState }) {
  return (
    <svg viewBox="0 0 1000 480" role="img" aria-label={labels["demo.stage"]}>
      <rect width="1000" height="480" rx="16" fill="#edf2ef" />
      <rect x="65" y="45" width="870" height="205" rx="12" fill="#183f37" />
      <path d="M65 250H935" stroke="#d8be8a" strokeWidth="9" />
      <path d="M0 425H1000" stroke="#d0dcd6" strokeWidth="3" />
      <rect x="420" y="368" width="215" height="18" rx="6" fill="#b99a70" />
      <path d="M439 386V444M616 386V444" stroke="#8c7354" strokeWidth="9" />
      {state.characters.map((c) => (
        <g
          key={c.id}
          data-character={c.id}
          data-move={c.move}
          transform={`translate(${c.at.x * 10},${c.at.y * 4.8})`}
        >
          <ellipse cy="132" rx="44" ry="8" fill="#183f37" opacity="0.08" />
          <circle
            cy="-13"
            r="29"
            fill={c.id === "teacher" ? "#b8cce5" : "#b8daca"}
            stroke="#25483c"
            strokeWidth="2"
          />
          <rect
            x="-36"
            y="23"
            width="72"
            height="83"
            rx="20"
            fill={c.id === "teacher" ? "#6889b4" : "#6d9c83"}
          />
          <path
            d={
              c.move === "reach" ? "M30 45L78 26" : "M-34 49L-47 87M34 49L47 87"
            }
            fill="none"
            stroke="#25483c"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M-19 104V132M19 104V132"
            stroke="#25483c"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <rect
            x="-53"
            y="-84"
            width="106"
            height="30"
            rx="15"
            fill="#f7f8f1"
          />
          <text textAnchor="middle" y="-63" className="stage-name">
            {label(`demo.character.${c.id}`)}
          </text>
          <text textAnchor="middle" y="164" className="stage-move">
            {label(`demo.move.${c.move}`)}
          </text>
        </g>
      ))}
      {state.objects.map((o) => (
        <g
          key={o.id}
          data-object={o.id}
          data-acted={String(o.acted)}
          transform={`translate(${o.at.x * 10},${o.at.y * 4.8 - 10})`}
        >
          {o.acted && <circle r="40" fill="#ecd5a2" opacity="0.5" />}
          <ellipse
            rx="23"
            ry="25"
            fill={o.acted ? "#dc8c5e" : "#c2aa91"}
            stroke="#70533d"
            strokeWidth="2"
          />
          <path d="M0-23Q3-40 18-33Q16-23 0-23" fill="#466f52" />
          <text textAnchor="middle" y="-48" className="stage-name">
            {label(`demo.object.${o.id}`)}
          </text>
        </g>
      ))}
    </svg>
  );
}
/** Preview at this module boundary. */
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
/** Mount Preview at this module boundary. */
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
