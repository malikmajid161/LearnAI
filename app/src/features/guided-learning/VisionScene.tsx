// Draws the Chapter 6 badge grid, colour channels and filter map; every number is computed by vision.ts. Owner: Majid.
import { badge, brighten, convolve, mix, patchSum, valueCount, verticalEdge, type Grid } from "./vision";
import type { Language } from "./catalog";

const ink = "#18213b",
  muted = "#52617a",
  action = "#1263b7",
  tint = "#e5f0fc",
  warm = "#e8683a";
const CELL = 36,
  GX = 190,
  GY = 120;
const gray = (v: number) => `rgb(${v},${v},${v})`;
const textOn = (v: number) => (v > 120 ? ink : "#fff");

const labels = {
  en: { size: "8 × 8 = 64 numbers", photo: "1000 × 1000 = 1,000,000 numbers", clamp: "260 is stopped at 255", channels: "8 × 8 × 3 = 192 numbers", filter: "Filter (weights)", map: "Filter output", edge: "edge", flat: "no edge", only: "Finds only vertical edges", scale: "0 black · 255 white", learned: "Learned like any weight", predict: "Predict, then check" },
  ur: { size: "8 × 8 = 64 اعداد", photo: "1000 × 1000 = 10 لاکھ اعداد", clamp: "260 کو 255 پر روک دیا", channels: "8 × 8 × 3 = 192 اعداد", filter: "فلٹر (وزن)", map: "فلٹر کا نتیجہ", edge: "کنارہ", flat: "کنارہ نہیں", only: "صرف عمودی کنارے ملتے ہیں", scale: "0 کالا · 255 سفید", learned: "دوسرے وزن کی طرح سیکھا جاتا ہے", predict: "اندازہ لگائیں، پھر جانچیں" },
};

/** What each narrated section of Chapter 6 shows (0 = first section). */
export function visionStep(lesson: string, part: number) {
  if (lesson === "6.1")
    return {
      numbers: part === 2 ? "all" : part === 1 ? "two" : part >= 4 && part !== 5 && part !== 6 ? "all" : "none",
      bright: part === 4,
      channels: part === 5,
      colour: part === 6,
      photo: part === 3,
    };
  return {
    numbers: "all",
    bright: false,
    channels: false,
    colour: false,
    photo: false,
    row: part === 0,
    kernel: part >= 1,
    patch: part === 2 ? [2, 0] : part === 3 ? [2, 2] : null,
    map: part >= 4,
    limits: part === 6,
  };
}

function Cells({ grid, x, y, cell, numbers, highlight }: { grid: Grid; x: number; y: number; cell: number; numbers: boolean | number[][]; highlight?: [number, number, number, number] }) {
  return (
    <g>
      {grid.map((row, r) =>
        row.map((v, c) => {
          const show = numbers === true || (Array.isArray(numbers) && numbers.some(([a, b]) => a === r && b === c));
          return (
            <g key={r + "-" + c}>
              <rect x={x + c * cell} y={y + r * cell} width={cell} height={cell} fill={gray(v)} stroke="#b9cbdc" strokeWidth="1" />
              {show && (
                <text x={x + c * cell + cell / 2} y={y + r * cell + cell / 2 + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={textOn(v)}>
                  {v}
                </text>
              )}
            </g>
          );
        }),
      )}
      {highlight && (
        <rect x={x + highlight[1] * cell} y={y + highlight[0] * cell} width={highlight[3] * cell} height={highlight[2] * cell} fill="none" stroke={warm} strokeWidth="4" rx="3" />
      )}
    </g>
  );
}

export function VisionScene({ lesson, part, language, clock }: { lesson: string; part: number; language: Language; clock: number }) {
  const l = labels[language];
  const reveal = Math.min(1, clock / 1800);
  const step = visionStep(lesson, part) as ReturnType<typeof visionStep> & { row?: boolean; kernel?: boolean; patch?: number[] | null; map?: boolean; limits?: boolean };
  const base = badge();
  const grid = step.bright ? brighten(base, 40) : base;
  const numbers = step.numbers === "all" ? true : step.numbers === "two" ? [[0, 0], [3, 3]] : false;
  if (lesson === "6.1") {
    const colour = mix(255, 200, 0);
    return (
      <g role="img" aria-label="image as numbers" opacity={0.35 + 0.65 * reveal}>
        {!step.channels && !step.colour && <Cells grid={grid} x={GX} y={GY} cell={CELL} numbers={numbers as boolean} highlight={part === 0 || part === 1 ? [0, 0, 1, 1] : undefined} />}
        {step.channels &&
          ["#d33b3b", "#2f9e55", "#1263b7"].map((tone, i) => (
            <g key={tone} transform={`translate(${GX + i * 190} ${GY + 30})`}>
              {base.map((row, r) => row.map((v, c) => <rect key={r + "-" + c} x={c * 21} y={r * 21} width="21" height="21" fill={tone} fillOpacity={v / 255} stroke="#b9cbdc" strokeWidth="0.5" />))}
              <text x="84" y="190" textAnchor="middle" fontSize="15" fontWeight="700" fill={ink}>{["R", "G", "B"][i]}</text>
            </g>
          ))}
        {step.colour && (
          <g>
            <rect x={GX} y={GY + 20} width="200" height="200" rx="16" fill={`rgb(${colour.join(",")})`} stroke="#b9cbdc" strokeWidth="2" />
            {["R", "G", "B"].map((name, i) => (
              <g key={name}>
                <text x={GX + 240} y={GY + 62 + i * 60} fontSize="16" fontWeight="700" fill={ink}>{name} {colour[i]}</text>
                <rect x={GX + 320} y={GY + 46 + i * 60} width="200" height="16" rx="8" fill={tint} />
                <rect x={GX + 320} y={GY + 46 + i * 60} width={(colour[i] / 255) * 200} height="16" rx="8" fill={["#d33b3b", "#2f9e55", "#1263b7"][i]} />
              </g>
            ))}
          </g>
        )}
        <g fontSize="16" fill={ink} fontWeight="700">
          {part === 2 && <text x={GX + 320} y={GY + 160}>{l.size}</text>}
          {part === 1 && <text x={GX + 320} y={GY + 40} fill={muted}>{l.scale}</text>}
          {part === 3 && <text x={GX + 320} y={GY + 160}>{l.photo}</text>}
          {part === 4 && (
            <>
              <text x={GX + 320} y={GY + 100}>40 + 40 = {brighten(base, 40)[0][0]}</text>
              <text x={GX + 320} y={GY + 140}>220 + 40 = 260</text>
              <text x={GX + 320} y={GY + 180} fill={warm}>{l.clamp}</text>
            </>
          )}
          {part === 5 && <text x={GX + 300} y={GY + 270}>{valueCount(8, 8, 3) === 192 ? l.channels : ""}</text>}
          {part === 7 && <text x={GX + 320} y={GY + 160} fill={action}>{l.predict}</text>}
        </g>
      </g>
    );
  }
  const map = convolve(base, verticalEdge);
  const patch = step.patch as number[] | null | undefined;
  const mapColour = (v: number) => (v >= 0 ? `rgba(18,99,183,${Math.min(1, Math.abs(v) / 720)})` : `rgba(232,104,58,${Math.min(1, Math.abs(v) / 720)})`);
  return (
    <g role="img" aria-label="filter on image" opacity={0.35 + 0.65 * reveal}>
      <Cells grid={base} x={172} y={GY} cell={34} numbers highlight={step.row ? [3, 0, 1, 3] : patch ? [patch[0], patch[1], 3, 3] : undefined} />
      {step.kernel && (
        <g transform={`translate(${GX + 280} ${GY})`}>
          <text x="60" y="-6" textAnchor="middle" fontSize="14" fontWeight="700" fill={muted}>{l.filter}</text>
          {verticalEdge.map((row, r) => row.map((w, c) => (
            <g key={r + "-" + c}>
              <rect x={c * 40} y={r * 40 + 6} width="40" height="40" fill={w > 0 ? tint : w < 0 ? "#fbe3d9" : "#fff"} stroke={action} />
              <text x={c * 40 + 20} y={r * 40 + 32} textAnchor="middle" fontSize="15" fontWeight="700" fill={ink}>{w}</text>
            </g>
          )))}
        </g>
      )}
      {patch && (
        <text x={GX + 280} y={GY + 190} fontSize="17" fontWeight="700" fill={warm}>
          = {patchSum(base, verticalEdge, patch[0], patch[1])} {patchSum(base, verticalEdge, patch[0], patch[1]) === 0 ? "· " + l.flat : "· " + l.edge}
        </text>
      )}
      {step.map && (
        <g transform={`translate(${GX + 470} ${GY + 20})`}>
          <text x="0" y="-8" fontSize="14" fontWeight="700" fill={muted}>{l.map}</text>
          {map.map((row, r) => row.map((v, c) => <rect key={r + "-" + c} x={c * 22} y={r * 22} width="22" height="22" fill={mapColour(v)} stroke="#d4e1ed" strokeWidth="0.5" />))}
          <text x="0" y="158" fontSize="15" fontWeight="700" fill={ink}>{Math.max(...map.flat())} / {Math.min(...map.flat())}</text>
        </g>
      )}
      {part === 5 && <text x={GX + 280} y={GY + 250} fontSize="15" fontWeight="700" fill={action}>{l.learned}</text>}
      {step.limits && <text x={GX + 280} y={GY + 250} fontSize="15" fontWeight="700" fill={warm}>{l.only}</text>}
      {part === 7 && <text x={GX + 280} y={GY + 250} fontSize="15" fontWeight="700" fill={action}>{l.predict}</text>}
    </g>
  );
}
