// Runs the quiz's repair experiment through the unchanged recognizer. Owner: Majid.
import { predict, type Label } from "@learnai/widgets-sim/recognizer";

/** Both the initial case and student edits use this same real comparison. */
export function runRepairComparison(name: Label) {
  return predict(
    [
      { id: "metal", features: [0.88, 0.94], label: "usb" },
      { id: "compact", features: [0.46, 0.86], label: name },
    ],
    [0.46, 0.86],
  );
}
