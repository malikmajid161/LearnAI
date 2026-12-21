import { useEffect, useRef } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import type { NetworkDiagram } from "../../../../packages/widgets/dataset-builder/src/ml";
import "./network-graph.css";

const width = 720;
const height = 252;
const positions = (count: number, x: number) =>
  Array.from({ length: count }, (_, i) => ({
    x,
    y: count === 1 ? height / 2 : 24 + i * (height - 48) / (count - 1),
  }));

export function NetworkGraph({ network, labels, loss = [] }: {
  network: NetworkDiagram;
  labels: string[];
  loss?: number[];
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const input = positions(network.inputWeights.length, 56);
    const hidden = positions(network.outputWeights.length, width / 2);
    const output = positions(Math.min(network.outputs, 6), width - 56);
    const magnitude = Math.max(1e-6, ...[...network.inputWeights, ...network.outputWeights].flat().map(Math.abs));
    function connect(from: typeof input, to: typeof input, weights: number[][]) {
      weights.forEach((row, i) => row.forEach((weight, j) => {
        ctx!.beginPath();
        ctx!.moveTo(from[i].x, from[i].y);
        ctx!.lineTo(to[j].x, to[j].y);
        ctx!.strokeStyle = weight >= 0 ? "#2588d0" : "#af4c29";
        ctx!.globalAlpha = .24 + .65 * (Math.abs(weight) / magnitude);
        ctx!.lineWidth = .7 + 3 * Math.abs(weight) / magnitude;
        ctx!.stroke();
      }));
    }
    connect(input, hidden, network.inputWeights);
    connect(hidden, output, network.outputWeights);
    ctx.globalAlpha = 1;
    for (const column of [input, hidden, output]) {
      column.forEach(({ x, y }, index) => {
        ctx.beginPath();
        ctx.arc(x, y, 11, 0, 2 * Math.PI);
        ctx.fillStyle = "#16466a";
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 11px system-ui";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(index + 1), x, y);
      });
    }
  }, [network]);
  const partial = network.inputs > 5 || network.hidden > 8 || network.outputs > 6;
  return <figure className="network-graph">
    <h3>{t("Trained neural network", "ٹرین شدہ نیورل نیٹ ورک")}</h3>
    <div className="network-graph-layers" dir="ltr" aria-hidden="true">
      <span>{t("Inputs", "ان پٹ")} <b>{network.inputs}</b></span>
      <span>{t("Hidden · ReLU", "درمیانی · ReLU")} <b>{network.hidden}</b></span>
      <span>{t("Outputs · Softmax", "آؤٹ پٹ · Softmax")} <b>{network.outputs}</b></span>
    </div>
    <canvas ref={canvas} width={width} height={height} role="img"
      aria-label={t(`Network with ${network.inputs} inputs, ${network.hidden} hidden neurons and ${network.outputs} output classes`,
        `نیٹ ورک میں ${network.inputs} ان پٹ، ${network.hidden} درمیانی نیورون اور ${network.outputs} آؤٹ پٹ ہیں۔`)} />
    <figcaption>
      {t("Blue connections have positive weights and orange connections have negative weights. Thicker lines show larger weights.",
        "نیلے رابطوں کے وزن مثبت اور نارنجی رابطوں کے وزن منفی ہیں۔ موٹی لکیر زیادہ وزن بتاتی ہے۔")}
      {partial && <> {t("The diagram shows the first neurons from each layer.", "خاکہ ہر تہہ کے ابتدائی نیورون دکھاتا ہے۔")}</>}
      <p>{t("Output classes", "آؤٹ پٹ زمرے")} · {labels.slice(0, 6).map((label, i) => <bdi key={label}>{i + 1}. {label}{i < Math.min(6, labels.length) - 1 ? " · " : ""}</bdi>)}</p>
      {loss.length > 1 && <p>{t("Measured training loss", "ناپی گئی ٹریننگ غلطی")} · <bdi>{loss[0].toFixed(4)} → {loss.at(-1)?.toFixed(4)}</bdi></p>}
    </figcaption>
  </figure>;
}
