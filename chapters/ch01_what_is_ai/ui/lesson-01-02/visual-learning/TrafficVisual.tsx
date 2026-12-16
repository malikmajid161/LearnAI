// Traffic visual implementation. Owner: Majid.
import { useEffect, useMemo, useRef } from "react";
import { useInterfaceLanguage } from "../../../../../app/src/InterfaceLanguage";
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
  timingText: string,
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
  ctx.fillText(`${timingText}`, x, 435);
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
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  const fixedName = ur ? "مقررہ ٹائمر" : "Fixed timer";
  const learnedName = ur ? "کیمرے سے اندازہ" : "Camera-based guess";
  const canvas = useRef<HTMLCanvasElement>(null);
  const frameTime = Math.floor(seconds * 20) / 20;
  const fixed = useMemo(
    () => simulateTraffic(frameTime, false, section, traffic),
    [frameTime, section, traffic],
  );
  const learned = useMemo(
    () => simulateTraffic(frameTime, true, section, traffic),
    [frameTime, section, traffic],
  );
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 960, 470);
    const timing = (s: TrafficState) => {
      const left = Math.ceil(s.remaining);
      return ur
        ? `${s.green === 0 ? "مشرقی" : "شمالی"} سڑک پر سبز بتی، ${left} سیکنڈ باقی`
        : `${s.green === 0 ? "East" : "North"} road green · ${left}s left`;
    };
    junction(ctx, fixed, 240, fixedName, timing(fixed));
    junction(ctx, learned, 720, learnedName, timing(learned));
    ctx.font = "11px Segoe UI";
    ctx.textAlign = "left";
    ctx.fillStyle = "#625773";
    ctx.fillText(
      ur ? "مشرقی سڑک کی تصویر" : "Camera picture of the east road",
      650,
      77,
    );
    camera(
      ctx,
      learned.cars
        .filter((c) => c.road === 0 && c.position <= 33)
        .map((c) => c.position),
      650,
      84,
    );
  }, [fixed, learned, fixedName, learnedName, ur]);
  const label = (en: string, urText: string) => (ur ? urText : en);
  return (
    <div className="traffic-visual">
      <p className="traffic-reading-guide">
        {section < 7
          ? label(
              "For now, both lights use 12 seconds. The lesson first explains the timer and trains the model. From “Check the result”, the right light uses the model's guess to choose 12 or 20 seconds.",
              "ابھی دونوں لائٹیں ۱۲ سیکنڈ استعمال کرتی ہیں۔ پہلے سبق ٹائمر سمجھاتا اور ماڈل کو سکھاتا ہے۔ «نتیجہ جانچیں» سے دائیں لائٹ ماڈل کے اندازے سے ۱۲ یا ۲۰ سیکنڈ چنتی ہے۔",
            )
          : label(
              "Left: a fixed 12-second timer. Right: the learned model guesses quiet or busy when a road turns green; a written rule chooses 12 or 20 seconds. Watch one full light change before comparing. AI may make a wrong guess.",
              "بائیں: ہمیشہ ۱۲ سیکنڈ کا ٹائمر۔ دائیں: سڑک کی بتی سبز ہوتے وقت سیکھا ہوا ماڈل کم یا زیادہ ٹریفک کا اندازہ لگاتا ہے؛ لکھا ہوا اصول ۱۲ یا ۲۰ سیکنڈ چنتا ہے۔ موازنہ کرنے سے پہلے ایک بار بتی بدلنے دیں۔ اے آئی غلط اندازہ بھی لگا سکتی ہے۔",
            )}
      </p>
      <canvas
        ref={canvas}
        width="960"
        height="470"
        role="img"
        aria-label={label(
          "Two animated traffic junctions. Compare their lights and waiting cars.",
          "دو چلتے ہوئے چوراہے۔ لائٹوں اور انتظار کرتی گاڑیوں کا موازنہ کریں۔",
        )}
      />
      <div className="traffic-metrics">
        {[
          [fixedName, fixed],
          [learnedName, learned],
        ].map(([name, value]) => {
          const s = value as TrafficState;
          return (
            <section key={String(name)}>
              <h3>{String(name)}</h3>
              <dl>
                <div>
                  <dt>{label("Arrived", "آئیں")}</dt>
                  <dd>{s.arrivals}</dd>
                </div>
                <div>
                  <dt>{label("Waiting", "انتظار میں")}</dt>
                  <dd>{s.cars.filter((c) => c.position <= 33).length}</dd>
                </div>
                <div>
                  <dt>{label("Crossed", "گزر گئیں")}</dt>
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
              {label("The camera’s guess", "کیمرے کا اندازہ")}
            </span>
            <h3>
              {hidePrediction
                ? label("Make your own guess", "اپنا اندازہ لگائیں")
                : learned.demand === "busy"
                  ? label("Looks busy", "زیادہ ٹریفک کا اندازہ")
                  : label("Looks quiet", "کم ٹریفک کا اندازہ")}
            </h3>
            <p>
              {label("Car pixels now", "اب گاڑیوں کے پکسل")}{" "}
              <strong>{learned.measurement}</strong> ·{" "}
              {label("Quiet example average", "کم ٹریفک کی اوسط")}{" "}
              <strong>{learned.means.quiet}</strong> ·{" "}
              {label("Busy example average", "زیادہ ٹریفک کی اوسط")}{" "}
              <strong>{learned.means.busy}</strong>
            </p>
            <small>
              {section === 8
                ? label(
                    "The example labels are swapped in this scene.",
                    "اس حصے میں مثالوں کے نام بدل دیے گئے ہیں۔",
                  )
                : label(
                    "This demo measures how much of the picture shows cars.",
                    "یہ ڈیمو دیکھتا ہے کہ تصویر میں گاڑیاں کتنی جگہ گھیر رہی ہیں۔",
                  )}
            </small>
          </div>
          <div className="traffic-examples">
            {trainingImages.map((e, i) => (
              <div key={i}>
                <span>
                  {(e.label === "busy") !== (section === 8)
                    ? label("Busy", "زیادہ ٹریفک")
                    : label("Quiet", "کم ٹریفک")}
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
            [
              label("Calculator", "کیلکولیٹر"),
              label(
                "Add numbers using a fixed rule",
                "مقررہ اصول سے نمبر جمع کریں",
              ),
            ],
            [
              label("Speech recognition", "آواز کی پہچان"),
              label(
                "Guess spoken words from a recording",
                "ریکارڈنگ سے الفاظ کا اندازہ لگائیں",
              ),
            ],
            [
              label("AI writing tool", "اے آئی تحریری ٹول"),
              label(
                "Use a request to draft a message",
                "درخواست سے پیغام کا مسودہ بنائیں",
              ),
            ],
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
