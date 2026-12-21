// Optional engine: asks the local Python (scikit-learn) service to fit the same prepared samples.
// The browser still prepares the data and keeps its own trainer; this only runs when the student
// picks "Python service" and the service is running on this computer.
import type { MlSettings, Parts, Report, Sample } from "../../../../packages/widgets/dataset-builder/src/ml";

export const PYTHON_SERVICE = "http://127.0.0.1:8000";

export type RemoteResult = { library: string; report: Report };

const plain = (samples: Sample[]) => samples.map((s) => ({ id: s.id, label: s.label, x: Array.from(s.x) }));

async function call(path: string, body: unknown, signal?: AbortSignal) {
  let response: Response;
  try {
    response = await fetch(PYTHON_SERVICE + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch {
    throw Error("python-offline");
  }
  if (!response.ok) {
    let detail = "python-failed";
    try {
      const data = await response.json();
      if (typeof data.detail === "string") detail = data.detail;
    } catch {
      /* keep the generic reason */
    }
    throw Error(["not-ready", "model-size", "numerical", "not-trained"].includes(detail) ? detail : "python-failed");
  }
  return response.json();
}

export async function pythonServiceReady(): Promise<boolean> {
  try {
    const response = await fetch(PYTHON_SERVICE + "/health");
    return response.ok;
  } catch {
    return false;
  }
}

export async function trainRemote(parts: Parts, classes: number, settings: MlSettings): Promise<RemoteResult> {
  const data = await call("/train-samples", {
    model: settings.model,
    classes,
    epochs: settings.epochs,
    hidden_units: settings.hidden_units,
    neighbours: settings.neighbours,
    seed: settings.seed,
    train: plain(parts.train),
    validation: plain(parts.validation),
    test: plain(parts.test),
  });
  return {
    library: String(data.library),
    report: { accuracy: data.accuracy, confusion: data.confusion, mistakes: data.mistakes, loss: data.loss },
  };
}

export async function predictRemote(x: Float32Array): Promise<number[]> {
  const data = await call("/predict-samples", { x: Array.from(x) });
  return data.scores as number[];
}
