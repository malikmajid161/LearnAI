// Shows inspection decisions and garden amounts using computed records. Owner: Majid.
import { LearningObject } from "@learnai/stage/classroom";
import { guideText } from "./catalog";
import { phaseAt, type SceneProps } from "./ObjectScenes";

/** Actual condition and prediction remain separate while fruit follows its computed decision. */
export function FruitScene({
  state,
  clock,
  language,
  part,
  experiment,
  matrix = false,
}: SceneProps & { matrix?: boolean }) {
  const t = (key: Parameters<typeof guideText>[0]) => guideText(key, language);
  const rows = state.records ?? [],
    active = rows[Math.floor(clock / 4500) % Math.max(1, rows.length)];
  const progress = phaseAt(clock % 4500, 800, 2500),
    reveal = experiment || part >= 1;
  if (matrix)
    return (
      <g fill="#302544" data-scene="inspection-destinations">
        {[0, 1].flatMap((reference) =>
          [0, 1].map((prediction) => {
            const members = rows.filter(
              (row) =>
                row.reference === reference && row.prediction === prediction,
            );
            const x = 190 + prediction * 342,
              y = 110 + reference * 173;
            const key =
              reference === prediction
                ? reference
                  ? "matchedDamage"
                  : "matchedSound"
                : reference
                  ? "missedDamageTray"
                  : "falseAlarmTray";
            return (
              <g key={`${reference}-${prediction}`}>
                <rect
                  x={x}
                  y={y}
                  width="324"
                  height="156"
                  rx="16"
                  fill={reference === prediction ? "#e1ede6" : "#f4e7dc"}
                  stroke={reference === prediction ? "#7aab92" : "#bf906b"}
                  strokeWidth="2"
                />
                <text
                  x={x + 162}
                  y={y + 27}
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="700"
                >
                  {t(key)}
                </text>
                <text x={x + 162} y={y + 51} textAnchor="middle" fontSize="15">
                  {t(reference ? "referenceDamaged" : "referenceSound")}
                </text>
                <text x={x + 162} y={y + 74} textAnchor="middle" fontSize="15">
                  {t(prediction ? "predictionDamaged" : "predictionSound")} ·{" "}
                  {members.length}
                </text>
                {members.map((row, i) => (
                  <g
                    key={row.id}
                    opacity={Math.max(0.2, phaseAt(clock, i * 180, 1000))}
                  >
                    <LearningObject
                      kind="fruit"
                      x={
                        520 +
                        (x + 16 + (i % 10) * 29 - 520) *
                          phaseAt(clock, i * 180, 1000)
                      }
                      y={
                        96 +
                        (y + 86 + Math.floor(i / 10) * 32 - 96) *
                          phaseAt(clock, i * 180, 1000)
                      }
                      size={27}
                      damaged={row.reference === 1}
                    />
                  </g>
                ))}
              </g>
            );
          }),
        )}
      </g>
    );
  return (
    <g fill="#302544" data-scene="fruit-inspection">
      <rect
        x="190"
        y="115"
        width="260"
        height="270"
        rx="16"
        fill="#eee8f4"
        stroke="#c5b8d6"
      />
      <text x="320" y="143" textAnchor="middle" fontSize="18">
        {t("testing")} · {rows.length}
      </text>
      {rows.map((row, i) => (
        <g key={row.id} opacity={active?.id === row.id ? 1 : 0.65}>
          <LearningObject
            kind="fruit"
            x={207 + (i % 6) * 38}
            y={165 + Math.floor(i / 6) * 45}
            size={34}
            damaged={row.reference === 1}
          />
        </g>
      ))}
      <rect
        x="480"
        y="172"
        width="92"
        height="152"
        rx="24"
        fill="#d4e4e5"
        stroke="#3d7981"
        strokeWidth="3"
      />
      <path d="M495 192H558M495 304H558" stroke="#3d7981" strokeWidth="4" />
      <path d="M453 256H831" stroke="#c4bbce" strokeWidth="13" />
      {[0, 1].map((prediction) => (
        <g key={prediction}>
          <rect
            x="638"
            y={prediction ? 298 : 137}
            width="216"
            height="128"
            rx="16"
            fill={prediction ? "#f1e4d6" : "#dcece6"}
            stroke={prediction ? "#b18655" : "#7aab92"}
          />
          <text
            x="746"
            y={prediction ? 324 : 164}
            textAnchor="middle"
            fontSize="16"
          >
            {t(prediction ? "inspectFruit" : "allowFruit")}
          </text>
          <text
            x="746"
            y={prediction ? 350 : 190}
            textAnchor="middle"
            fontSize="16"
          >
            {t(prediction ? "predictionDamaged" : "predictionSound")}
          </text>
        </g>
      ))}
      {active && (
        <LearningObject
          kind="fruit"
          x={reveal ? 360 + progress * 350 : 360}
          y={reveal ? 226 + (active.prediction ? 140 : -25) * progress : 226}
          size={54}
          damaged={active.reference === 1}
        />
      )}
      <text x="520" y="450" textAnchor="middle" fontSize="16">
        {active && t(active.reference ? "referenceDamaged" : "referenceSound")}{" "}
        ·{" "}
        {reveal && active
          ? t(
              active.prediction === active.reference
                ? "matchingPair"
                : "differentPair",
            )
          : t("inspectOne")}
      </text>
    </g>
  );
}

/** Water columns encode real predicted and recorded amounts, not animation speed. */
export function GardenScene({
  state,
  clock,
  language,
  part,
  experiment,
}: SceneProps) {
  const t = (key: Parameters<typeof guideText>[0]) => guideText(key, language);
  const progress = phaseAt(clock, 900, 3000);
  return (
    <g fill="#302544" data-scene="garden-watering">
      {["training", "validation", "testing"].map((role, column) => {
        const bed = state.garden?.find((item) => item.role === role),
          x = 190 + column * 226;
        const record =
          bed?.rows[Math.floor(clock / 6000) % Math.max(1, bed.rows.length)];
        return (
          <g key={role}>
            <rect
              x={x}
              y="114"
              width="212"
              height="320"
              rx="16"
              fill={role === "testing" && !bed ? "#e8e5ec" : "#e3eee7"}
              stroke="#adc7b7"
              strokeWidth="2"
            />
            <text
              x={x + 106}
              y="142"
              textAnchor="middle"
              fontSize="17"
              fontWeight="700"
            >
              {t(role as "training" | "validation" | "testing")}
            </text>
            {record ? (
              <>
                <text x={x + 106} y="171" textAnchor="middle" fontSize="14">
                  {t("weatherReading")}: {record.x.toFixed(2)}
                </text>
                <LearningObject kind="plant" x={x + 19} y={196} size={72} />
                <path
                  d={`M${x + 115} 207h48v29h-48Z M${x + 115} 214l-22-10v30l22-9`}
                  fill="#73a9b8"
                  stroke="#3f7287"
                  strokeWidth="2"
                />
                {progress > 0 &&
                  [0, 1, 2].map((drop) => (
                    <path
                      key={drop}
                      d={`M${x + 95 - drop * 13} ${240 + ((clock / 25 + drop * 12) % 42)}q-7 10 0 14q7-4 0-14`}
                      fill="#4d98b4"
                      opacity={progress}
                    />
                  ))}
                <text x={x + 106} y="301" textAnchor="middle" fontSize="14">
                  {t("measuredWater")}: {record.y.toFixed(2)}
                </text>
                <rect
                  x={x + 16}
                  y="312"
                  width="180"
                  height="14"
                  rx="7"
                  fill="#cbd9d8"
                />
                <rect
                  x={x + 16}
                  y="312"
                  width={180 * record.y}
                  height="14"
                  rx="7"
                  fill="#769a85"
                />
                <text x={x + 106} y="355" textAnchor="middle" fontSize="14">
                  {t("predictedWater")}: {record.prediction.toFixed(2)}
                </text>
                <rect
                  x={x + 16}
                  y="366"
                  width="180"
                  height="14"
                  rx="7"
                  fill="#cbd9d8"
                />
                <rect
                  x={x + 16}
                  y="366"
                  width={
                    180 *
                    record.prediction *
                    (part < 2 && !experiment ? 0 : progress)
                  }
                  height="14"
                  rx="7"
                  fill="#507fa4"
                />
                <text x={x + 106} y="413" textAnchor="middle" fontSize="15">
                  {t("waterDifference")}:{" "}
                  {Math.abs(record.prediction - record.y).toFixed(3)}
                </text>
              </>
            ) : (
              <>
                <rect
                  x={x + 75}
                  y="247"
                  width="62"
                  height="54"
                  rx="8"
                  fill="#b7a9c7"
                />
                <path
                  d={`M${x + 87} 247v-18a19 19 0 0138 0v18`}
                  fill="none"
                  stroke="#78658e"
                  strokeWidth="6"
                />
                <text x={x + 106} y="338" textAnchor="middle" fontSize="15">
                  {t("sealedTest")}
                </text>
              </>
            )}
          </g>
        );
      })}
      <text x="520" y="452" textAnchor="middle" fontSize="16">
        {t("nearbyDays")} → {t("predictedWater")}
      </text>
    </g>
  );
}
