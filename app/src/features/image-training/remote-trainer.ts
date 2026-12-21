// Optional engine: asks the local Python (scikit-learn) service to fit the same prepared samples.
// The browser still prepares the data and keeps its own trainer; this only runs when the student
// picks "Python service" and the service is running on this computer.
import type { MlSettings, NetworkDiagram, Parts, Report, Sample } from "../../../../packages/widgets/dataset-builder/src/ml";

export const PYTHON_SERVICE = "http://127.0.0.1:8000";

export type RemoteResult = { library: string; report: Report; modelId: string; graph?: import("../../../../packages/widgets/dataset-builder/src/model-graph").ModelGraph; network?: NetworkDiagram };

const plain = (samples: Sample[]) => samples.map((s) => ({ id: s.id, label: s.label, x: Array.from(s.x) }));

async function call(path: string, body: unknown, signal?: AbortSignal) {
  let response: Response;
  try {
    response = await fetch(PYTHON_SERVICE + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: signal ?? AbortSignal.timeout(180_000),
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
    throw Error(["not-ready", "model-size", "numerical", "not-trained", "pytorch-unavailable", "unsupported-engine-model"].includes(detail) ? detail : "python-failed");
  }
  return response.json();
}

export async function pythonServiceReady(): Promise<boolean> {
  try {
    const response = await fetch(PYTHON_SERVICE + "/capabilities", { signal: AbortSignal.timeout(2_000) });
    return response.ok && (await response.json()).service === "learnai-training";
  } catch {
    return false;
  }
}

export async function startPythonService(): Promise<boolean> {
  try {
    const start = window.learnaiDesktop?.startTrainingService;
    return start ? await start() : await pythonServiceReady();
  } catch {
    return false;
  }
}

export async function trainRemote(parts: Parts, classes: number, settings: MlSettings): Promise<RemoteResult> {
  const data = await call("/train-samples", {
    model: settings.model,
    engine: settings.engine === "pytorch" ? "pytorch" : "sklearn",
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
    modelId: data.model_id,
    graph: data.graph,
    network: data.network ?? undefined,
    report: { accuracy: data.accuracy, confusion: data.confusion, mistakes: data.mistakes, loss: data.loss },
  };
}

export async function predictRemote(x: Float32Array, modelId: string): Promise<number[]> {
  const data = await call("/predict-samples", { x: Array.from(x), model_id: modelId });
  return data.scores as number[];
}
