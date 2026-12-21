// Board implementation. Owner: Majid.
import { ObjectArt } from "@learnai/stage/classroom";
import type { WorldState } from "@learnai/stage/world";
import type { LabState } from "./lab";
import {
  addColumns,
  DEMO_PACING,
  numberList,
  processedRows,
  sumRows,
} from "./calculations";
import { text as t } from "../../../../app/src/runtime";
import { EverydayBoard } from "./EverydayBoard";
const label = (value: string) =>
  t(
    value === "unknown"
      ? "lab.unknown"
      : value === "mouse"
        ? "stage.mouse"
        : "stage.usb",
  );
export { label };
/** Board at this module boundary. */
export function Board({ lab, world }: { lab: LabState; world: WorldState }) {
  const scene = lab.scene,
    calc = lab.calculation;
  if (scene >= 6 && scene <= 8) return <EverydayBoard lab={lab} />;
  const title = t(
    [
      "",
      "stage.question",
      "stage.variety",
      "stage.try",
      "stage.train",
      "stage.test",
      "demo.scene.6",
      "demo.scene.7",
      "demo.scene.8",
      "stage.small",
      "stage.columns",
      "stage.list",
      "stage.recap",
    ][scene],
  );
  return (
    <g
      className="board-content"
      fill="#f5f1dc"
      fontFamily="system-ui, sans-serif"
    >
      <text x="271" y="101" fontSize="19" fontWeight="650">
        {title}
      </text>
      <path d="M271 117H754" stroke="#76a29a" opacity=".5" />
      {scene === 1 && (
        <g>
          <g transform="translate(508 184)">
            <ObjectArt kind="usb-metal" size={1.5} />
          </g>
          <text
            x="508"
            y="246"
            textAnchor="middle"
            fontSize="25"
            fontWeight="650"
          >
            {lab.labelVisible ? t("stage.usb") : "?"}
          </text>
          <text
            x="508"
            y="279"
            textAnchor="middle"
            fontSize="14"
            fill="#b9d6c8"
          >
            {t("stage.use")}
          </text>
        </g>
      )}
      {scene === 2 && (
        <g>
          {["metal", "plastic", "swivel"].map((id, i) => (
            <g
              key={id}
              transform={`translate(${337 + i * 168} 179)`}
              opacity={lab.memory.includes(id) ? 1 : 0.28}
            >
              <rect
                x="-62"
                y="-39"
                width="124"
                height="116"
                rx="13"
                fill="#f9f1d9"
              />
              <g transform="translate(0 0)">
                <ObjectArt kind={"usb-" + id} />
              </g>
              <text y="40" textAnchor="middle" fontSize="13" fill="#31545b">
                {t("stage." + id)}
              </text>
              <text y="61" textAnchor="middle" fontSize="11" fill="#55766c">
                {t("stage.usb")}
              </text>
            </g>
          ))}
          <text
            x="508"
            y="282"
            textAnchor="middle"
            fontSize="12"
            fill="#bad6c7"
          >
            {t("stage.notbrain")}
          </text>
        </g>
      )}
      {scene === 3 && (
        <g>
          {["new-a", "new-b", "mouse"].map((id, i) => (
            <g key={id} transform={`translate(${337 + i * 168} 177)`}>
              <ObjectArt
                kind={id === "mouse" ? "mouse" : "usb-" + id}
                size={1.1}
              />
              <text y="56" textAnchor="middle" fontSize="13">
                {lab.humanLabels.includes(id)
                  ? id === "mouse"
                    ? lab.memory.includes("mouse")
                      ? t("stage.mouse")
                      : t("human.unknown")
                    : t("stage.usb")
                  : "?"}
              </text>
            </g>
          ))}
        </g>
      )}
      {scene === 4 && (
        <g>
          {["metal", "plastic", "swivel"].map((id, i) => (
            <g
              key={id}
              opacity={lab.model.examples.some((e) => e.id === id) ? 1 : 0.2}
              transform={`translate(${333 + i * 171} 169)`}
            >
              <rect
                x="-62"
                y="-29"
                width="124"
                height="80"
                rx="10"
                fill="#edf0d7"
              />
              <ObjectArt kind={"usb-" + id} size={0.7} />
              <text y="32" textAnchor="middle" fontSize="13" fill="#31545b">
                {t("stage.usb")}
              </text>
              <path
                d={`M0 57L${(1 - i) * 171} 88`}
                stroke="#e1be71"
                fill="none"
              />
            </g>
          ))}
          <rect
            x="443"
            y="245"
            width="131"
            height="39"
            rx="17"
            fill="#e2b563"
          />
          <text
            x="508"
            y="269"
            textAnchor="middle"
            fontSize="14"
            fill="#27484d"
          >
            {t("stage.pattern")}
          </text>
        </g>
      )}
      {scene === 5 && (
        <g>
          {["usb-new-a", "usb-new-b", "mouse"].map((id, i) => {
            const result = [...lab.tests].reverse().find((r) => r.query === i);
            return (
              <g key={id} transform={`translate(${337 + i * 168} 168)`}>
                <ObjectArt kind={id} />
                <rect
                  x="-72"
                  y="36"
                  width="144"
                  height="34"
                  rx="16"
                  fill={result?.label === "unknown" ? "#f0c77f" : "#b7dbbd"}
                  opacity={result ? 1 : 0.2}
                />
                <text y="58" textAnchor="middle" fontSize="13" fill="#284c50">
                  {result ? label(result.label) : "?"}
                </text>
              </g>
            );
          })}
          <text
            x="508"
            y="281"
            textAnchor="middle"
            fontSize="12"
            fill="#bad6c7"
          >
            {t("stage.provided")}
          </text>
        </g>
      )}
      {scene >= 9 && scene <= 11 && calc && (
        <g>
          {(["child", "robot"] as const).map((who, i) => {
            const elapsed = Math.max(0, world.clock - calc.start),
              stopped = who === "child" ? calc.childStopped : calc.robotStopped;
            const time = stopped ?? elapsed,
              duration = DEMO_PACING[calc.kind][who],
              done = stopped !== null;
            const x = 393 + i * 238;
            const count = processedRows(elapsed, duration, 100),
              sum =
                calc.kind === "small"
                  ? addColumns(2, 3)
                  : addColumns(4728, 6895);
            const step = processedRows(elapsed, duration, sum.steps.length);
            return (
              <g key={who} transform={`translate(${x} 0)`}>
                <text y="141" textAnchor="middle" fontSize="13" fill="#c3dcca">
                  {t(who === "child" ? "stage.student" : "stage.robot")}
                </text>
                {calc.kind === "list" ? (
                  <>
                    <rect
                      x="-93"
                      y="151"
                      width="186"
                      height="65"
                      rx="5"
                      fill="#f0ebd7"
                    />
                    {Array.from({ length: 20 }, (_, cell) => {
                      const offset = Math.min(80, Math.floor(count / 20) * 20),
                        index = offset + cell;
                      const x = -73 + (cell % 5) * 36,
                        y = 164 + Math.floor(cell / 5) * 14;
                      return (
                        <g key={cell}>
                          <rect
                            x={x - 15}
                            y={y - 10}
                            width="30"
                            height="13"
                            rx="2"
                            fill={
                              index < count
                                ? "#c9dec3"
                                : index === count
                                  ? "#eac77c"
                                  : "transparent"
                            }
                          />
                          <text
                            x={x}
                            y={y}
                            textAnchor="middle"
                            fontSize="10"
                            fill="#36595a"
                          >
                            {numberList[index]}
                          </text>
                        </g>
                      );
                    })}
                    <text
                      y="234"
                      textAnchor="middle"
                      fontSize="15"
                      fontWeight="700"
                    >
                      {count + " / " + numberList.length}
                    </text>
                    <text y="253" textAnchor="middle" fontSize="15">
                      {t("stage.total") +
                        ": " +
                        sumRows(numberList, count).toLocaleString("en-US")}
                    </text>
                  </>
                ) : (
                  <>
                    <text
                      y="179"
                      textAnchor="middle"
                      fontSize={calc.kind === "small" ? 29 : 23}
                      fontWeight="650"
                    >
                      {calc.kind === "small" ? "2 + 3" : "4,728 + 6,895"}
                    </text>
                    <text
                      y="215"
                      textAnchor="middle"
                      fontSize="28"
                      fill="#f3cf84"
                    >
                      {done ? sum.total.toLocaleString("en-US") : "…"}
                    </text>
                    {!done &&
                      calc.kind === "columns" &&
                      who === "child" &&
                      sum.steps[Math.min(step, sum.steps.length - 1)] && (
                        <text y="240" textAnchor="middle" fontSize="12">
                          {(() => {
                            const s =
                              sum.steps[Math.min(step, sum.steps.length - 1)];
                            return `${s.left} + ${s.right} + ${s.carryIn} → ${s.digit}   ${t("stage.carry")} ${s.carryOut}`;
                          })()}
                        </text>
                      )}
                  </>
                )}
                <text
                  y="270"
                  textAnchor="middle"
                  fontSize="13"
                  fill={done ? "#bddcb7" : "#b4cfc6"}
                >
                  {(time / 1000).toFixed(1) +
                    "s · " +
                    t(done ? "stage.finished" : "stage.waiting")}
                </text>
              </g>
            );
          })}
        </g>
      )}
      {scene === 12 && (
        <g>
          <g transform="translate(379 171)">
            <ObjectArt kind="usb-swivel" size={1.2} />
          </g>
          <text x="379" y="224" textAnchor="middle" fontSize="15">
            {t("stage.examples")}
          </text>
          <text
            x="379"
            y="249"
            textAnchor="middle"
            fontSize="12"
            fill="#bad6c7"
          >
            {t("stage.predictions")}
          </text>
          <text
            x="641"
            y="183"
            textAnchor="middle"
            fontSize="33"
            fill="#efd292"
          >
            {addColumns(2, 3).total}
          </text>
          <text x="641" y="224" textAnchor="middle" fontSize="15">
            {t("stage.arithmetic")}
          </text>
          <text
            x="641"
            y="249"
            textAnchor="middle"
            fontSize="12"
            fill="#bad6c7"
          >
            {t("panel.calc.note")}
          </text>
        </g>
      )}
      {scene >= 9 && (
        <text x="751" y="296" textAnchor="end" fontSize="10" fill="#c8d8bc">
          {t("timing.demo")}
        </text>
      )}
    </g>
  );
}
