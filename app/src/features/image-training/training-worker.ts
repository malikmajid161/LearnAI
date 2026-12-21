import { modelGraph } from "../../../../packages/widgets/dataset-builder/src/model-graph";
import {
  trainAndReport,
  type MlSettings,
  type Trained,
} from "../../../../packages/widgets/dataset-builder/src/ml";
import {
  collectionIssues,
  type Collection,
  type Example,
} from "../dataset-builder/collection";
import { fitEncoder, type Encoder } from "../dataset-builder/encoding";
import { predictRemote, trainRemote } from "./remote-trainer";
const scope = self as unknown as {
  onmessage: ((event: MessageEvent) => void) | null;
  postMessage: (value: unknown) => void;
};
let model: Trained | null = null,
  encoder: Encoder | null = null,
  labels: string[] = [],
  remoteId: string | null = null;
scope.onmessage = async (event) => {
  try {
    if (event.data.type === "predict") {
      if (!encoder || (!model && !remoteId)) throw Error("not-trained");
      const vector = encoder.encode(event.data.example as Example);
      const scores = remoteId ? await predictRemote(vector, remoteId) : model!.predict(vector);
      if (scores.some((value) => !Number.isFinite(value)))
        throw Error("numerical");
      scope.postMessage({
        type: "prediction",
        scores: Object.fromEntries(
          labels.map((label, index) => [label, scores[index]]),
        ),
      });
      return;
    }
    const collection = event.data.collection as Collection,
      settings = event.data.settings as MlSettings;
    model = null;
    encoder = null;
    remoteId = null;
    if (collectionIssues(collection).length) throw Error("not-ready");
    if (
      (["decision_tree","random_forest","svm","naive_bayes"].includes(settings.model) && collection.examples.length > 600) ||
      (settings.model === "knn" && collection.examples.length > 1500) ||
      (settings.model === "neural_network" && collection.examples.length > 5000)
    )
      throw Error("model-size");
    const started = performance.now();
    scope.postMessage({type:"trace",stage:"encode",current:collection.examples.length});
    encoder = fitEncoder(collection);
    scope.postMessage({type:"trace",stage:"encoded",current:encoder.dimensions});
    labels = collection.categories;
    const parts = { train: [], validation: [], test: [] } as Parameters<
      typeof trainAndReport
    >[0];
    for (const example of collection.examples)
      parts[example.split!].push({
        id: example.id,
        label: labels.indexOf(example.label),
        x: encoder.encode(example),
      });
    scope.postMessage({type:"trace",stage:"split",current:parts.train.length,total:parts.test.length});
    if (settings.engine === "python" || settings.engine === "pytorch") {
      scope.postMessage({type:"trace",stage:"python",current:parts.train.length});
      const outcome = await trainRemote(parts, labels.length, settings);
      remoteId = outcome.modelId;
      outcome.report.loss.forEach((loss, index, all) => scope.postMessage({ type: "progress", epoch: index + 1, total: all.length, loss }));
      scope.postMessage({type:"trace",stage:"evaluated",current:parts.test.length});
      scope.postMessage({
        type: "done",
        result: {
          ...outcome.report,
          mistakes: outcome.report.mistakes.slice(0, 30),
          mistakeCount: outcome.report.mistakes.length,
          labels,
          dimensions: encoder.dimensions, graphFeatures: encoder.graphFeatures,
          seconds: (performance.now() - started) / 1000,
          library: outcome.library,
          network: outcome.network, graph: outcome.graph,
          sizes: { train: parts.train.length, validation: parts.validation.length, test: parts.test.length },
        },
      });
      return;
    }
    const trained = await trainAndReport(
      parts,
      labels.length,
      settings,
      (epoch, total, loss) => scope.postMessage({ type: "progress", epoch, total, loss }),
    );
    if (trained.report.loss.some((value) => !Number.isFinite(value)))
      throw Error("numerical");
    if (
      trained.model
        .predict(parts.train[0].x)
        .some((value) => !Number.isFinite(value))
    )
      throw Error("numerical");
    model = trained.model;
    scope.postMessage({type:"trace",stage:"evaluated",current:parts.test.length});
    scope.postMessage({
      type: "done",
      result: {
        ...trained.report,
        network: trained.model.network, graph: modelGraph(trained.model, parts),
        mistakes: trained.report.mistakes.slice(0, 30),
        mistakeCount: trained.report.mistakes.length,
        labels,
        dimensions: encoder.dimensions, graphFeatures: encoder.graphFeatures,
        seconds: (performance.now() - started) / 1000,
        sizes: {
          train: parts.train.length,
          validation: parts.validation.length,
          test: parts.test.length,
        },
      },
    });
  } catch (error) {
    scope.postMessage({
      type: "error",
      reason: error instanceof Error ? error.message : "failed",
    });
  }
};
