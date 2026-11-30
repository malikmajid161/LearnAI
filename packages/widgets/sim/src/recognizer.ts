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
