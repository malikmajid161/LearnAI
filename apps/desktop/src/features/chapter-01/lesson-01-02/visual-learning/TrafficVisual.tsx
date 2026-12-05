// Traffic visual implementation. Owner: Majid.
import { useEffect, useRef } from "react";
import {
  cameraPixels,
  simulateTraffic,
  trainingImages,
  type TrafficState,
} from "./traffic";

/** Camera at this module boundary. */
function camera(
  context: CanvasRenderingContext2D,
  positions: number[],
  x: number,
  y: number,
) {
  const pixels = cameraPixels(positions);
  context.fillStyle = "#263e48";
  context.fillRect(x, y, 128, 32);
  pixels.forEach((pixel, i) => {
    if (pixel) {
      context.fillStyle = "#f4c35d";
      context.fillRect(x + (i % 32) * 4, y + Math.floor(i / 32) * 4, 4, 4);
    }
  });
}
/** Junction at this module boundary. */
function junction(
  ctx: CanvasRenderingContext2D,
  state: TrafficState,
  x: number,
  label: string,
) {
  const y = 230;
  ctx.fillStyle = "#edf1e9";
  ctx.fillRect(x - 218, 65, 436, 340);
  for (const [dx, dy] of [
    [-190, -135],
    [82, -135],
    [-190, 80],
    [82, 80],
  ]) {
    ctx.fillStyle = "#d9d6e6";
    ctx.fillRect(x + dx, y + dy, 108, 65);
    ctx.fillStyle = "#bcb3ce";
    ctx.fillRect(x + dx + 8, y + dy - 5, 92, 9);
    for (let w = 0; w < 4; w++) {
      ctx.fillStyle = "#f8f4df";
      ctx.fillRect(x + dx + 10 + w * 23, y + dy + 17, 12, 18);
    }
  }
  ctx.fillStyle = "#4d5966";
  ctx.fillRect(x - 218, y - 36, 436, 72);
  ctx.fillRect(x - 36, y - 165, 72, 340);
  ctx.strokeStyle = "#cfd5d8";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(x - 218, y + 10);
  ctx.lineTo(x + 218, y + 10);
  ctx.moveTo(x + 10, y - 165);
  ctx.lineTo(x + 10, y + 175);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#e6e9eb";
  for (let stripe = 0; stripe < 5; stripe++) {
    ctx.fillRect(x - 62, y - 30 + stripe * 12, 14, 7);
    ctx.fillRect(x - 30 + stripe * 12, y - 62, 7, 14);
  }
  for (const car of state.cars) {
    if (car.position < 0) continue;
    const p = -198 + car.position * 3.7;
    const cx = car.road === 0 ? x + p : x - 19,
      cy = car.road === 0 ? y - 18 : y + p;
    ctx.save();
    ctx.translate(cx, cy);
    if (car.road === 1) ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "#182a3440";
    ctx.fillRect(-10, -4, 23, 13);
    ctx.fillStyle = ["#f3bc53", "#82b8bd", "#d9c9ea", "#eb8b79"][car.id % 4];
    ctx.beginPath();
    ctx.roundRect(-11, -7, 23, 13, 4);
    ctx.fill();
    ctx.fillStyle = "#344c60";
    ctx.fillRect(-2, -5, 7, 9);
    ctx.fillStyle = "#f9eed0";
    ctx.fillRect(9, -5, 2, 3);
    ctx.restore();
  }
  for (const road of [0, 1] as const) {
    const sx = road === 0 ? x - 67 : x + 45,
      sy = road === 0 ? y + 46 : y - 72;
    ctx.fillStyle = "#263a46";
    ctx.beginPath();
    ctx.roundRect(sx, sy, 21, 48, 5);
    ctx.fill();
    ctx.fillStyle = state.green === road ? "#31514c" : "#fa8477";
    ctx.beginPath();
    ctx.arc(sx + 10, sy + 12, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = state.green === road ? "#76dfba" : "#31514c";
    ctx.beginPath();
    ctx.arc(sx + 10, sy + 34, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#29334c";
  ctx.font = "600 18px Segoe UI";
  ctx.textAlign = "center";
  ctx.fillText(label, x, 35);
  ctx.font = "13px Segoe UI";
  ctx.fillText(
    `${state.green === 0 ? "East" : "North"} green · ${Math.ceil(state.remaining)}s remaining`,
    x,
    435,
  );
}
/** Traffic Visual at this module boundary. */
export function TrafficVisual({
  section,
  seconds,
  traffic,
  hidePrediction = false,
}: {
  section: number;
  seconds: number;
  traffic?: "quiet" | "rush";
  hidePrediction?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fixed = simulateTraffic(seconds, false, section, traffic),
    learned = simulateTraffic(seconds, true, section, traffic);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 960, 470);
    junction(ctx, fixed, 240, "Written schedule");
    junction(ctx, learned, 720, "Camera-informed controller");
    ctx.font = "11px Segoe UI";
    ctx.textAlign = "left";
    ctx.fillStyle = "#625773";
    ctx.fillText("Camera thumbnail · east approach", 650, 77);
    camera(
      ctx,
      learned.cars
        .filter((c) => c.road === 0 && c.position <= 33)
        .map((c) => c.position),
      650,
      84,
    );
  }, [fixed, learned]);
  return (
    <div className="traffic-visual">
      <canvas
        ref={canvas}
        width="960"
        height="470"
        role="img"
        aria-label={`Two animated traffic junctions. Fixed controller has ${fixed.cleared} cleared cars. Camera-informed controller has ${learned.cleared} cleared cars.`}
      />
      <div className="traffic-metrics">
        {[
          ["Written schedule", fixed],
          ["Camera-informed controller", learned],
        ].map(([name, value]) => {
          const s = value as TrafficState;
          return (
            <section key={String(name)}>
              <h3>{String(name)}</h3>
              <dl>
                <div>
                  <dt>Arrived</dt>
                  <dd>{s.arrivals}</dd>
                </div>
                <div>
                  <dt>Waiting</dt>
                  <dd>{s.cars.filter((c) => c.position <= 33).length}</dd>
                </div>
                <div>
                  <dt>Cleared</dt>
                  <dd>{s.cleared}</dd>
                </div>
              </dl>
            </section>
          );
        })}
      </div>
      {section >= 5 && section <= 10 && (
        <div className="traffic-model">
          <div>
            <span className="l12-method">
              Camera model · nearest learned average
            </span>
            <h3>
              {hidePrediction
                ? "Make your prediction below"
                : learned.demand === "busy"
                  ? "Busy road predicted"
                  : "Quiet road predicted"}
            </h3>
            <p>
              Measured vehicle pixels <strong>{learned.measurement}</strong> ·
              Quiet average <strong>{learned.means.quiet}</strong> · Busy
              average <strong>{learned.means.busy}</strong>
            </p>
            <small>
              {section === 8
                ? "Training labels deliberately swapped for this guided scene."
                : "Simplified camera data. This model measures colour coverage, not real-world safety."}
            </small>
          </div>
          <div className="traffic-examples">
            {trainingImages.map((e, i) => (
              <div key={i}>
                <span>
                  {section === 8
                    ? e.label === "busy"
                      ? "quiet"
                      : "busy"
                    : e.label}
                </span>
                <div className="camera-grid">
                  {cameraPixels(e.positions).map((v, j) => (
                    <i
                      key={j}
                      style={{ background: v ? "#f4c35d" : "#263e48" }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {section === 11 && (
        <div className="traffic-applications">
          {[
            ["Calculator", "Numbers → written formula → total"],
            ["Speech recognition", "Sound → learned patterns → words"],
            ["Generative AI", "Prompt → learned model → new content"],
          ].map(([name, description]) => (
            <article key={name}>
              <h3>{name}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
