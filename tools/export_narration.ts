import { writeFileSync, mkdirSync } from "node:fs";
import { romanLesson } from "../frontend/src/app/roman-urdu";
const output =
  "content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/narration";
mkdirSync(output, { recursive: true });
const segments = romanLesson.map((s) => ({
  id: s.id,
  text: s.text,
  file: `roman_${s.id}.mp3`,
}));
writeFileSync(
  `${output}/roman-urdu-manifest.json`,
  JSON.stringify(
    {
      language: "ur-Latn",
      reference: "content/reference/voice/teacher-reference.aac",
      status:
        "Awaiting matching voice recordings; reference clip is not generated lesson narration",
      segments,
      dynamicNarration: {
        source: "weights_updated event from the real model",
        fields: [
          "sampleId",
          "prediction",
          "target",
          "error",
          "before.w1",
          "w1",
          "before.w2",
          "w2",
          "before.b",
          "b",
          "mistakes",
        ],
        note: "Never record or hardcode predicted answers in scene JSON. Dynamic sentences must use the current event's actual values.",
      },
    },
    null,
    2,
  ),
);
writeFileSync(
  "docs/roman-urdu-narration.txt",
  segments
    .map(
      (s, i) => `${i + 1}. ${romanLesson[i].title}\nFile: ${s.file}\n${s.text}`,
    )
    .join("\n\n") +
    "\n\nLive training template:\n{sampleId}: computer ne {predictionLabel} kaha; teacher ka jawab {targetLabel} tha. Error {target} minus {prediction} = {error}.\nSahi ho: Andaza sahi tha, is liye weights aur bias nahin badle.\nGhalat ho: Rang ke weight mein {deltaW1}, size ke weight mein {deltaW2}, aur bias mein {deltaB} ka farq aya. Ab line naye weights se nikli.\nAb poore data par {mistakes} mistakes hain.\n",
);
console.log(
  `Exported ${segments.length} Roman Urdu lesson sections and the live event contract.`,
);
