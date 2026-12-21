// Computes nearest-example object recognition from labelled feature measurements. Owner: Khuzaima.
export type Features = readonly [number, number];
export type Label = "usb" | "mouse";
export interface Example {
  id: string;
  features: Features;
  label: Label;
}
export interface Prediction {
  label: Label | "unknown";
  distance: number | null;
  nearestId: string | null;
}
/** Validate at this module boundary. */
function validate(features: Features) {
  if (
    features.length !== 2 ||
    features.some((n) => !Number.isFinite(n) || n < 0 || n > 1)
  )
    throw new Error("Features must be two finite normalized measurements");
}
/** Deliberately small 1-nearest-example model. It receives no asset names. */
export function predict(
  examples: readonly Example[],
  query: Features,
  radius = 0.26,
): Prediction {
  validate(query);
  if (!Number.isFinite(radius) || radius < 0 || radius > 2)
    throw new Error("Invalid rejection radius");
  let nearest: Example | null = null;
  let distance = Infinity;
  for (const example of examples) {
    validate(example.features);
    const d = Math.hypot(
      example.features[0] - query[0],
      example.features[1] - query[1],
    );
    if (d < distance) {
      nearest = example;
      distance = d;
    }
  }
  return {
    label: nearest && distance <= radius ? nearest.label : "unknown",
    distance: nearest ? distance : null,
    nearestId: nearest?.id ?? null,
  };
}

export interface RecognizerState {
  examples: Example[];
  query: Features;
  prediction: Prediction | null;
  tests: number;
}
export type ModelAction =
  | { type: "teach"; example: Example }
  | { type: "remove"; id: string }
  | { type: "relabel"; id: string; label: Label }
  | { type: "query"; features: Features }
  | { type: "test" }
  | { type: "reset" };
/** Both guided demonstrations and student controls call this same reducer. */
export function act(
  state: RecognizerState,
  action: ModelAction,
): RecognizerState {
  const next = structuredClone(state);
  switch (action.type) {
    case "reset":
      return { examples: [], query: [0.82, 0.94], prediction: null, tests: 0 };
    case "teach":
      validate(action.example.features);
      next.examples = next.examples.filter((e) => e.id !== action.example.id);
      next.examples.push(structuredClone(action.example));
      break;
    case "remove":
      next.examples = next.examples.filter((e) => e.id !== action.id);
      break;
    case "relabel":
      next.examples = next.examples.map((e) =>
        e.id === action.id ? { ...e, label: action.label } : e,
      );
      break;
    case "query":
      validate(action.features);
      next.query = [...action.features];
      break;
    case "test":
      next.prediction = predict(next.examples, next.query);
      next.tests++;
      return next;
  }
  // Never leave a stale prediction visible after its evidence changes.
  next.prediction = null;
  return next;
}

export interface LabeledExample {
  id: string;
  label: string;
  features: number[];
}

export interface RecognitionResult {
  label: string | "Unknown";
  closestExampleId: string;
  distance: number;
  withinThreshold: boolean;
}

/**
 * Predict from the nearest labelled toy example. Feature vectors are kept
 * deliberately small and visible so a learner can inspect each comparison.
 */
export function recognizeNearestExample(
  input: number[],
  examples: LabeledExample[],
  threshold: number,
): RecognitionResult {
  if (examples.length === 0) {
    throw new Error("recognizer requires at least one labelled example");
  }
  if (!Number.isFinite(threshold) || threshold < 0) {
    throw new Error("recognizer threshold must be a finite non-negative number");
  }
  if (input.length === 0 || input.some((value) => !Number.isFinite(value))) {
    throw new Error("recognizer input must contain finite feature values");
  }

  let closest = examples[0];
  let closestDistance = distance(input, closest.features);

  for (const example of examples.slice(1)) {
    const candidateDistance = distance(input, example.features);
    if (candidateDistance < closestDistance) {
      closest = example;
      closestDistance = candidateDistance;
    }
  }

  const withinThreshold = closestDistance <= threshold;
  return {
    label: withinThreshold ? closest.label : "Unknown",
    closestExampleId: closest.id,
    distance: closestDistance,
    withinThreshold,
  };
}

function distance(left: number[], right: number[]): number {
  if (left.length !== right.length) {
    throw new Error("recognizer feature vectors must have the same length");
  }

  const squaredDistance = left.reduce((sum, value, index) => {
    const other = right[index];
    if (other === undefined || !Number.isFinite(other)) {
      throw new Error("recognizer examples must contain finite feature values");
    }
    return sum + (value - other) ** 2;
  }, 0);

  return Math.sqrt(squaredDistance);
}
