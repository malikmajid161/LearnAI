import { ProjectLibrary } from "../training-lab/ProjectLibrary";
import { ModelDiagram } from "./ModelDiagram";
import { NetworkGraph } from "../training-lab/NetworkGraph";
import type { NetworkDiagram } from "../../../../packages/widgets/dataset-builder/src/ml";
import TrainingWorker from "./training-worker.ts?worker&inline";
import { TrainingTrace, type TrainingEvent } from "../training-lab/TrainingTrace";
import { chooseTrainingMode, selectedTrainingMode, type TrainingMode } from "../dataset-builder/store";
import { NumericLab } from "../training-lab/NumericLab";
import { AlgorithmGuide } from "../training-lab/AlgorithmGuide";
import { algorithms } from "../training-lab/algorithms";
import { finishLab } from "../training-lab/workspace-scroll";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ModelKind } from "../../../../packages/widgets/dataset-builder/src/ml";
import { CourseBack } from "../../CourseBack";
import { CourseHeader } from "../../CourseInterface";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import {
  collectionIssues,
  type Collection,
  type Example,
} from "../dataset-builder/collection";
import {
  datasetOwnerKey,
  listDatasets,
  selectedTrainingDataset,
  pixels,
  shrink,
} from "../dataset-builder/store";
import { readSound } from "../dataset-builder/audio";
import { startPythonService } from "./remote-trainer";
import { DataGuide } from "../dataset-builder/DataGuide";
import "../guided-learning/model-lab.css";
import "../dataset-builder/dataset-builder.css";
import "./image-training.css";

type Settings = {
  model: ModelKind;
  epochs: number;
  hidden_units: number;
  neighbours: number;
  seed: number;
  engine: "browser" | "python" | "pytorch";
};
type Result = {
  library?: string;
  labels: string[];
  accuracy: { train: number; validation: number | null; test: number };
  confusion: number[][];
  mistakes: {
    id: string;
    label: number;
    predicted: number;
    confidence: number;
  }[];
  mistakeCount: number;
  loss: number[];
  seconds: number;
  dimensions: number;
  graphFeatures?: import("../dataset-builder/encoding").GraphFeature[];
  graph?: import("../../../../packages/widgets/dataset-builder/src/model-graph").ModelGraph;
  network?: NetworkDiagram;
  sizes: { train: number; validation: number; test: number };
};
type Run = {
  id: string;
  when: number;
  dataset: string;
  datasetName: string;
  version: number;
  settings: Settings;
  accuracy: Result["accuracy"];
  seconds: number;
};
const runsKey = () => "learnai-image-runs:" + datasetOwnerKey();
const loadRuns = (): Run[] => {
  try {
    return JSON.parse(localStorage.getItem(runsKey()) ?? "[]");
  } catch {
    return [];
  }
};
const percent = (value: number | null) =>
  value === null ? "—" : Math.round(value * 100) + "%";
export function ImageTraining() {
  const { language } = useInterfaceLanguage(),
    ur = language === "ur";
  const t = (en: string, translation: string) => (ur ? translation : en);
  const [mode,setMode] = useState<TrainingMode>(selectedTrainingMode);
  const [events,setEvents] = useState<TrainingEvent[]>([]);
  const [datasets, setDatasets] = useState<Collection[]>([]),
    [datasetId, setDatasetId] = useState("");
  const [settings, setSettings] = useState<Settings>({
    model: "logistic_regression",
    epochs: 30,
    hidden_units: 32,
    neighbours: 3,
    seed: 42,
    engine: "browser",
  });
  const [pythonUp, setPythonUp] = useState<boolean | null>(null);
  const [result, setResult] = useState<Result | null>(null),
    [busy, setBusy] = useState(false),
    [trained, setTrained] = useState(false),
    [progress, setProgress] = useState({ epoch: 0, total: 0 });
  const [error, setError] = useState(""),
    [runs, setRuns] = useState<Run[]>(loadRuns),
    [sentence, setSentence] = useState(""),
    [values, setValues] = useState<Record<number, string>>({});
  const [prediction, setPrediction] = useState<{
      scores: Record<string, number>;
      inputs?: string[];
      automatic?: boolean;
      data?: string;
      text?: string;
    } | null>(null),
    [predicting, setPredicting] = useState(false);
  const worker = useRef<Worker | null>(null),
    generation = useRef(0),
    used = useRef<Collection | null>(null),
    pending = useRef<Example | null>(null),
    running = useRef(false),
    predictionStarted = useRef(0),
    automaticPrediction = useRef(false);
  useEffect(() => {
    void listDatasets()
      .then((list) => {
        setDatasets(list);
        setDatasetId(
          list.find((dataset) => dataset.id === selectedTrainingDataset())
            ?.id ??
            list.find((dataset) => !collectionIssues(dataset).length)?.id ??
            list[0]?.id ??
            "",
        );
      })
      .catch(() =>
        setError(
          t("Could not open saved datasets.", "محفوظ ڈیٹا سیٹ نہیں کھلے۔"),
        ),
      );
    return () => {
      generation.current++;
      worker.current?.terminate();
    };
  }, []);
  const dataset = datasets.find((item) => item.id === datasetId) ?? null;
  const [submitted, setSubmitted] = useState(false);
  const fields = useMemo(() => {
    if (dataset?.kind !== "table") return [];
    const rows = dataset.examples.filter(row => row.split === "train");
    return (dataset.featureColumns ?? []).map(index => {
      const cells = rows.map(row => row.values?.[index]?.trim() ?? "");
      const numeric = cells.length > 0 && cells.every(v => v && Number.isFinite(Number(v)));
      const numbers = numeric ? cells.map(Number) : [];
      return { index, numeric, min: Math.min(...numbers), max: Math.max(...numbers),
        choices: numeric ? [] : [...new Set(cells)].filter(Boolean) };
    });
  }, [dataset]);
  const checked = fields.map(field => {
    const raw = (values[field.index] ?? "").trim();
    const problem = !raw ? t("Required", "ضروری ہے")
      : !field.numeric ? ""
      : !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw) || !Number.isFinite(Number(raw))
      ? t("Enter a valid number", "درست عدد لکھیں")
      : Number(raw) < field.min || Number(raw) > field.max
      ? t("Outside training range", "تربیتی حد سے باہر") : "";
    return {...field, problem};
  });
  const issues = useMemo(
    () => (dataset ? collectionIssues(dataset) : []),
    [dataset],
  );
  const modelTooLarge = Boolean(
    dataset &&
      ((["decision_tree","random_forest","svm","naive_bayes"].includes(settings.model) && dataset.examples.length > 600) || (settings.model === "knn" && dataset.examples.length > 1500) ||
        (settings.model === "neural_network" &&
          dataset.examples.length > 5000)),
  );
  function reset() {
    setSubmitted(false);
    generation.current++;
    worker.current?.terminate();
    worker.current = null;
    running.current = false;
    setBusy(false);
    setTrained(false);
    setResult(null);
    setPrediction(null);
    setPredicting(false);
    setError("");
    setEvents([]);
  }
  useEffect(() => {
    reset();
  }, [settings]);
  async function train() {
    if (!dataset || issues.length || modelTooLarge || running.current) return;
    reset();
    running.current = true;
    setBusy(true);
    const token = ++generation.current;
    used.current = dataset;
    setProgress({ epoch: 0, total: 0 });
    try {
      if (settings.engine !== "browser") {
        const ready = await startPythonService();
        if (token !== generation.current) return;
        setPythonUp(ready);
        if (!ready) throw Error("python-offline");
      }
      let prepared = dataset;
      if (dataset.kind === "images") {
        const examples: Example[] = [];
        for (let start = 0; start < dataset.examples.length; start += 24) {
          examples.push(
            ...(await Promise.all(
              dataset.examples
                .slice(start, start + 24)
                .map(async (example) => ({
                  ...example,
                  features: Array.from(await pixels(example.data!)),
                })),
            )),
          );
          if (token !== generation.current) return;
        }
        prepared = { ...dataset, examples };
      }
      if (token !== generation.current) return;
      const active = new TrainingWorker();
      worker.current = active;
      active.onerror = () => {
        if (token !== generation.current) return;
        running.current = false;
        setBusy(false);
        setPredicting(false);
        setError(
          t(
            "The training worker stopped. Try again or use a smaller dataset.",
            "ٹریننگ رک گئی۔ دوبارہ کوشش کریں یا چھوٹا ڈیٹا سیٹ دیں۔",
          ),
        );
      };
      active.onmessage = (event) => {
        if (token !== generation.current) return;
        const response = event.data;
        if (response.type === "progress") { setProgress(response); setEvents(items => [...items,{stage:"fit",current:response.epoch,total:response.total,loss:response.loss}].slice(-350)); }
        else if (response.type === "trace") setEvents(items => [...items,response].slice(-350));
        else if (response.type === "done") {
          const measured = response.result as Result;
          setResult(measured);
          setTrained(true);
          setBusy(false);
          running.current = false;
          const sample = prepared.examples.find(example => example.split === "test");
          if (sample) {
            pending.current = sample;
            predictionStarted.current = performance.now();
            automaticPrediction.current = true;
            setPredicting(true);
            active.postMessage({ type: "predict", example: sample });
          }
          const run: Run = {
            id: crypto.randomUUID(),
            when: Date.now(),
            dataset: dataset.id,
            datasetName: dataset.name,
            version: dataset.version,
            settings: { ...settings },
            accuracy: measured.accuracy,
            seconds: measured.seconds,
          };
          const next = [run, ...loadRuns()].slice(0, 20);
          setRuns(next);
          try {
            localStorage.setItem(runsKey(), JSON.stringify(next));
          } catch {
            setError(
              t(
                "Results are ready, but history could not be saved.",
                "نتائج تیار ہیں، مگر تاریخ محفوظ نہیں ہوئی۔",
              ),
            );
          }
        } else if (response.type === "prediction") {
          const example = pending.current;
          const automatic = automaticPrediction.current;
          const show = () => {
            if (token !== generation.current) return;
            setPrediction({ scores: response.scores, inputs: example?.values, data: example?.data, text: example?.text, automatic });
            setPredicting(false);
          };
          window.setTimeout(show, Math.max(0, 5_000 - (performance.now() - predictionStarted.current)));
        } else {
          setBusy(false);
          setPredicting(false);
          running.current = false;
          setError(
            response.reason === "python-offline"
              ? t(
                  "The Python service is not running on this computer. Choose the Built-in engine, or start the service and try again.",
                  "اس کمپیوٹر پر پائتھن سروس نہیں چل رہی۔ اندرونی انجن چنیں، یا سروس چلا کر دوبارہ کوشش کریں۔",
                )
              : response.reason === "python-failed"
              ? t(
                  "The Python service could not finish this run. Try the Built-in engine.",
                  "پائتھن سروس یہ ٹریننگ مکمل نہ کر سکی۔ اندرونی انجن آزمائیں۔",
                )
              : response.reason === "numerical"
              ? t(
                  "Training became unstable. Try logistic regression or fewer neurons.",
                  "ٹریننگ غیر مستحکم ہوئی۔ لاجسٹک ریگریشن یا کم نیورون آزمائیں۔",
                )
              : t(
                  "Check the dataset and input values. Training uses non-empty numbers or category text; the answer must be kept separate.",
                  "ڈیٹا سیٹ اور ان پٹ جانچیں۔ درست نمبر یا زمرے کا متن دیں؛ جواب الگ رکھیں۔",
                ),
          );
        }
      };
      active.postMessage({ type: "train", collection: prepared, settings });
    } catch (failure) {
      if (token === generation.current) {
        setBusy(false);
        running.current = false;
        setError(
          failure instanceof Error && failure.message === "python-offline"
            ? t("Could not start the local training service. Use Built-in or check the Python installation.", "مقامی ٹریننگ سروس شروع نہیں ہوئی۔ اندرونی انجن آزمائیں یا پائتھن کی تنصیب دیکھیں۔")
            : t(
            "An example could not be read. Check it in Dataset Builder.",
            "ایک مثال پڑھی نہیں گئی۔ ڈیٹا سیٹ بلڈر میں جانچیں۔",
          ),
        );
      }
    }
  }
  function predict(example: Example) {
    if (!trained || !worker.current) return;
    setError("");
    pending.current = example;
    predictionStarted.current = performance.now();
    automaticPrediction.current = false;
    setPrediction(null);
    setPredicting(true);
    worker.current.postMessage({ type: "predict", example });
  }
  async function predictFile(file: File) {
    if (!dataset || !trained || predicting) return;
    const token = generation.current;
    setPrediction(null);
    setPredicting(true);
    setError("");
    try {
      const example: Example = {
        id: "new-example",
        label: "",
        name: file.name,
      };
      if (dataset.kind === "images") {
        if (file.size > 8_000_000) throw Error("size");
        const data = await shrink(file);
        if (!data) throw Error("image");
        Object.assign(example, {
          data,
          features: Array.from(await pixels(data)),
        });
      } else Object.assign(example, await readSound(file));
      if (token === generation.current) predict(example);
    } catch {
      if (token === generation.current) {
        setPredicting(false);
        setError(
          t(
            "Use a readable picture under 8 MB or a WAV/MP3/OGG clip of 0.1–10 seconds under 8 MB.",
            "۸ MB سے چھوٹی درست تصویر یا ۰٫۱–۱۰ سیکنڈ کی WAV/MP3/OGG آواز دیں۔",
          ),
        );
      }
    }
  }
  const best = prediction ? Object.entries(prediction.scores).sort((a,b)=>b[1]-a[1])[0] : null;
  return (
    <div
      className="app-shell course-shell"
      dir={ur ? "rtl" : "ltr"}
      lang={language}
    >
      <CourseHeader />
      <main className="course-main model-lab image-training dataset-builder">
        <CourseBack href="#/dataset-builder" />
        <h1>{t("Train & predict", "ٹرین کریں اور پیش گوئی لیں")}</h1>
        <p>
          {t(
            "Choose your data and one task. Train a real model, inspect what it learned, then try a new example.",
            "اپنا ڈیٹا اور ایک کام چنیں۔ اصل ماڈل ٹرین کریں، سیکھا ہوا نتیجہ جانچیں، پھر نئی مثال آزمائیں۔",
          )}
        </p>
        <DataGuide />
        <AlgorithmGuide />
        {dataset && <section className="lab-start"><label>{t("Your saved dataset", "آپ کا محفوظ ڈیٹا سیٹ")}<select value={datasetId} disabled={busy} onChange={event=>{reset();setDatasetId(event.target.value);setValues({});setSentence("");}}>{datasets.map(item=><option key={item.id} value={item.id}>{item.name} · {item.examples.length} {t("examples","مثالیں")}</option>)}</select></label>
        <div className="lab-task-switch" role="group" aria-label={t("Choose what to learn", "کیا سیکھنا ہے چنیں")}>{(["classification","clustering","regression"] as const).map(task=><button key={task} type="button" aria-pressed={mode===task} disabled={busy} onClick={()=>{reset();chooseTrainingMode(task);setMode(task);}}>{task==="classification"?t("Predict a category", "زمرہ بتائیں"):task==="clustering"?t("Find groups / patterns", "گروہ / نمونے ڈھونڈیں"):t("Predict a number", "نمبر بتائیں")}</button>)}</div></section>}
        {mode!=="classification" && <NumericLab dataset={dataset} preferredKind={mode==="regression"?"linear_regression":"kmeans"} />}
        {!datasets.length && (
          <>
          <p className="lab-empty">
            {t(
              "Make and split your own dataset, or start from an example project below.",
              "اپنا ڈیٹا سیٹ بنائیں اور تقسیم کریں، یا نیچے دیا گیا مثالی پروجیکٹ شروع کریں۔",
            )}{" "}
            <a href="#/dataset-builder">
              {t("Open Dataset Builder", "ڈیٹا سیٹ بلڈر کھولیں")}
            </a>
          </p>
            <ProjectLibrary onSaved={(saved) => { setDatasets([saved]); setDatasetId(saved.id); }} />
          </>
        )}
        {dataset && mode==="classification" && (
          <>
            <div className="dataset-training-layout">
              <section className="dataset-panel">
                <div className="dataset-panel-heading">
                  <span className="dataset-step-number">1</span>
                  <h2>{t("Choose & train", "چنیں اور ٹرین کریں")}</h2>
                </div>
                <form
                  className="dataset-training-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void train();
                  }}
                >
                  <p>
                    {dataset.examples.length.toLocaleString()}{" "}
                    {t("examples", "مثالیں")} · {dataset.categories.length}{" "}
                    {t("categories", "زمرے")} · v{dataset.version}
                  </p>
                  {(
                    <label>
                      {t("Training engine", "ٹریننگ انجن")}
                      <select
                        aria-label={t("Training engine", "ٹریننگ انجن")}
                        data-testid="engine-select"
                        disabled={busy}
                        value={settings.engine}
                        onChange={(event) => {
                          const engine = event.target.value as Settings["engine"];
                          setSettings({ ...settings, engine, model: engine === "pytorch" ? "neural_network" : settings.model });
                          setPythonUp(null);
                        }}
                      >
                        <option value="browser">
                          {t("Built-in (runs in this app)", "اندرونی (اسی ایپ میں)")}
                        </option>
                        <option value="python">
                          {t("Python service — scikit-learn", "پائتھن سروس — سائیکٹ لرن")}
                        </option>
                        <option value="pytorch">
                          {t("Python service — PyTorch neural network", "پائتھن سروس — PyTorch نیورل نیٹ ورک")}
                        </option>
                      </select>
                      {settings.engine !== "browser" && (
                        <small data-testid="engine-status" role="status">
                          {pythonUp === null
                            ? t("Press Train model to connect to the local Python service.", "مقامی پائتھن سروس سے جڑنے کے لیے ماڈل ٹرین کریں۔")
                            : pythonUp ? t("Python service is running.", "پائتھن سروس چل رہی ہے۔")
                            : t("Python service is not running on this computer. Choose Built-in, or start it first.", "اس کمپیوٹر پر پائتھن سروس نہیں چل رہی۔ اندرونی انجن چنیں یا پہلے اسے چلائیں۔")}
                        </small>
                      )}
                    </label>
                  )}
                  <label>
                    {t("Model", "ماڈل")}
                    <select
                      aria-label={t("Model", "ماڈل")}
                      disabled={busy || settings.engine === "pytorch"}
                      value={settings.model}
                      onChange={(event) =>
                        setSettings({
                          ...settings,
                          model: event.target.value as ModelKind,
                        })
                      }
                    >
                      {algorithms.filter(item => ["decision_tree","random_forest","svm","naive_bayes"].includes(item.id)).map(item => <option key={item.id} value={item.id} disabled={dataset.examples.length > 600}>{item.id === "svm" && settings.engine === "python" ? t("Support vector machine (RBF)", "سپورٹ ویکٹر مشین (RBF)") : item.name[language]}</option>)}
                      <option value="logistic_regression">
                        {t(
                          "Logistic regression — learn patterns",
                          "لاجسٹک ریگریشن — نمونے سیکھیں",
                        )}
                      </option>
                      <option
                        value="knn"
                        disabled={dataset.examples.length > 1500}
                      >
                        {t(
                          "Nearest neighbours — compare examples",
                          "قریب ترین پڑوسی — مثالیں ملائیں",
                        )}
                      </option>
                      <option
                        value="neural_network"
                        disabled={dataset.examples.length > 5000}
                      >
                        {t("Small neural network", "چھوٹا نیورل نیٹ ورک")}
                      </option>
                    </select>
                  </label>
                  {dataset.examples.length > 600 && (
                    <p className="dataset-small-note">
                      {t(
                        "All rows are used in their saved partitions. Extra classifiers are limited to 600 examples. Neighbours is limited to 1,500 examples and neural networks to 5,000 so large files remain manageable. Use logistic regression for up to 100,000 CSV rows.",
                        "تمام قطاریں اپنے محفوظ حصوں میں استعمال ہوتی ہیں۔ اضافی درجہ بندی ماڈل ۶۰۰ مثالوں تک محدود ہیں۔ پڑوسی ماڈل ۱٬۵۰۰ اور نیورل نیٹ ورک ۵٬۰۰۰ مثالوں تک ہے۔ ۱۰۰٬۰۰۰ CSV قطاروں کے لیے لاجسٹک ریگریشن چنیں۔",
                      )}
                    </p>
                  )}
                  {settings.model === "neural_network" && (
                    <>
                      <label>
                        {t("Training passes", "ٹریننگ کی باریاں")}
                        <input
                          disabled={busy}
                          type="range"
                          min={1}
                          max={100}
                          value={settings.epochs}
                          onChange={(event) =>
                            setSettings({
                              ...settings,
                              epochs: event.target.valueAsNumber,
                            })
                          }
                        />
                        <output>{settings.epochs}</output>
                      </label>
                      <label>
                        {t("Neurons", "نیورون")}
                        <input
                          disabled={busy}
                          type="range"
                          min={2}
                          max={128}
                          value={settings.hidden_units}
                          onChange={(event) =>
                            setSettings({
                              ...settings,
                              hidden_units: event.target.valueAsNumber,
                            })
                          }
                        />
                        <output>{settings.hidden_units}</output>
                      </label>
                    </>
                  )}
                  {settings.model === "knn" && (
                    <label>
                      {t("Neighbours to compare", "موازنہ کرنے والے پڑوسی")}
                      <input
                        disabled={busy}
                        type="range"
                        min={1}
                        max={15}
                        value={settings.neighbours}
                        onChange={(event) =>
                          setSettings({
                            ...settings,
                            neighbours: event.target.valueAsNumber,
                          })
                        }
                      />
                      <output>{settings.neighbours}</output>
                    </label>
                  )}
                  {issues.length > 0 && (
                    <div className="dataset-check-warning">
                      <strong>
                        {t(
                          "Finish preparing this dataset first",
                          "پہلے یہ ڈیٹا سیٹ مکمل کریں",
                        )}
                      </strong>
                      <p>
                        {t(
                          "Use 2–20 categories, at least 5 examples each, and a saved train/validation/test split.",
                          "۲–۲۰ زمرے، فی زمرہ کم از کم ۵ مثالیں اور محفوظ ٹریننگ/ویلیڈیشن/ٹیسٹ تقسیم بنائیں۔",
                        )}
                      </p>
                      <a href="#/dataset-builder">
                        {t("Open Dataset Builder", "ڈیٹا سیٹ بلڈر کھولیں")}
                      </a>
                    </div>
                  )}
                  {!result && <div className="next-step-card lab-action-hint"><strong>{busy ? t("The model is learning. Watch the real steps beside this panel.", "ماڈل سیکھ رہا ہے۔ اس پینل کے ساتھ اصل مراحل دیکھیں۔") : t("Next: choose a model, then press Train model.", "اگلا قدم: ماڈل چنیں، پھر ماڈل ٹرین کریں دبائیں۔")}</strong></div>}
                  <div className="dataset-builder-actions">
                    <button
                      type="submit"
                      className="primary"
                      disabled={busy || Boolean(issues.length) || modelTooLarge}
                    >
                      {busy
                        ? t("Training…", "ٹریننگ جاری ہے…")
                        : t("Train model", "ماڈل ٹرین کریں")}{" "}
                      <span aria-hidden="true">{ur ? "←" : "→"}</span>
                    </button>
                    {busy && (
                      <button type="button" onClick={reset}>
                        {t("Cancel training", "ٹریننگ منسوخ کریں")}
                      </button>
                    )}
                  </div>
                  {busy && (
                    <div role="status">
                      <progress
                        max={progress.total || 1}
                        value={progress.epoch}
                      />
                      <p>
                        {progress.total
                          ? t(
                              `${progress.epoch} / ${progress.total} passes`,
                              `${progress.epoch} / ${progress.total} باریاں`,
                            )
                          : t(
                              "Preparing the examples…",
                              "مثالیں تیار ہو رہی ہیں…",
                            )}
                      </p>
                    </div>
                  )}
                </form>
              </section>
              <section className="dataset-panel" aria-live="polite">
                <TrainingTrace events={events} busy={busy} />
                {result?.graph && <ModelDiagram features={result.graphFeatures} graph={result.graph} labels={result.labels} ur={ur} />}
                {result?.network && <NetworkGraph network={result.network} labels={result.labels} loss={result.loss} />}
                <div className="dataset-panel-heading">
                  <span className="dataset-step-number">2</span>
                  <h2>
                    {t("Check the measured results", "حقیقی نتائج جانچیں")}
                  </h2>
                </div>
                {!result ? (
                  <div className="dataset-empty">
                    <h3>
                      {t("Your results will appear here", "نتائج یہاں آئیں گے")}
                    </h3>
                    <p>
                      {t(
                        "Press Train model. Your data will determine the result.",
                        "ماڈل ٹرین کریں دبائیں۔ نتیجہ آپ کے ڈیٹا سے نکلے گا۔",
                      )}
                    </p>
                  </div>
                ) : (
                  <>
                    {result.library && (
                      <p data-testid="engine-used">
                        {t("Trained with", "ٹریننگ کا انجن")}: <strong>{result.library}</strong>
                      </p>
                    )}
                    <div className="dataset-category-counts">
                      {(["train", "validation", "test"] as const).map(
                        (part, index) => (
                          <span key={part}>
                            {
                              [
                                t("Training", "ٹریننگ"),
                                t("Validation", "ویلیڈیشن"),
                                t("Final test", "آخری ٹیسٹ"),
                              ][index]
                            }
                            <strong>{percent(result.accuracy[part])}</strong>
                            {result.sizes[part].toLocaleString()}{" "}
                            {t("examples", "مثالیں")}
                          </span>
                        ),
                      )}
                    </div>
                    <p>
                      {t(
                        `Measured on all ${Object.values(result.sizes)
                          .reduce((sum, value) => sum + value, 0)
                          .toLocaleString()} examples in their separate parts. Training took ${result.seconds.toFixed(1)} seconds.`,
                        `تمام ${Object.values(result.sizes)
                          .reduce((sum, value) => sum + value, 0)
                          .toLocaleString()} مثالوں کی الگ حصوں میں جانچ۔ ٹریننگ میں ${result.seconds.toFixed(1)} سیکنڈ لگے۔`,
                      )}
                    </p>
                    {result.accuracy.train - result.accuracy.test > 0.2 && (
                      <p className="dataset-check-warning">
                        {t(
                          "Training is much better than test accuracy. Try more varied data or a simpler model; it may have memorised the examples.",
                          "ٹریننگ کی درستگی ٹیسٹ سے بہت زیادہ ہے۔ مختلف ڈیٹا یا سادہ ماڈل آزمائیں؛ شاید مثالیں یاد ہو گئیں۔",
                        )}
                      </p>
                    )}
                    <div className="dataset-table-scroll">
                      <table className="image-training-table" dir="ltr">
                        <caption>
                          {t(
                            "Actual category / predicted category — final test",
                            "اصل زمرہ / پیش گوئی کا زمرہ — آخری ٹیسٹ",
                          )}
                        </caption>
                        <thead>
                          <tr>
                            <th>
                              {t("Actual ↓ / Predicted →", "اصل ↓ / اندازہ →")}
                            </th>
                            {result.labels.map((label) => (
                              <th key={label}>
                                <bdi>{label}</bdi>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {result.confusion.map((row, index) => (
                            <tr key={index}>
                              <th>
                                <bdi>{result.labels[index]}</bdi>
                              </th>
                              {row.map((value, column) => (
                                <td
                                  key={column}
                                  className={
                                    index === column
                                      ? "right"
                                      : value
                                        ? "wrong"
                                        : ""
                                  }
                                >
                                  {value.toLocaleString()}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p>
                      {result.mistakeCount
                        ? t(
                            `${result.mistakeCount.toLocaleString()} final-test mistakes. First ${result.mistakes.length} shown below.`,
                            `آخری ٹیسٹ میں ${result.mistakeCount.toLocaleString()} غلطیاں۔ پہلی ${result.mistakes.length} نیچے ہیں۔`,
                          )
                        : t(
                            "No mistakes on this test partition. Try genuinely new examples too.",
                            "اس ٹیسٹ حصے میں غلطی نہیں۔ واقعی نئی مثالیں بھی آزمائیں۔",
                          )}
                    </p>
                    {result.mistakeCount > 0 && (
                      <details>
                        <summary>{t("See mistakes", "غلطیاں دیکھیں")}</summary>
                        <ul>
                          {result.mistakes.map((mistake) => (
                            <li key={mistake.id}>
                              <bdi>
                                {
                                  used.current?.examples.find(
                                    (example) => example.id === mistake.id,
                                  )?.name
                                }
                              </bdi>
                              : {t("actual", "اصل")}{" "}
                              <bdi>{result.labels[mistake.label]}</bdi> →{" "}
                              <bdi>{result.labels[mistake.predicted]}</bdi>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </>
                )}
              </section>
            </div>
            {trained && result && (
              <section className="dataset-panel dataset-prediction">
                <div className="dataset-panel-heading">
                  <span className="dataset-step-number">3</span>
                  <div>
                    <h2>{t("Try a new example", "نئی مثال آزمائیں")}</h2>
                    <p>
                      {t(
                        "Use something that was not in your dataset. This is a prediction, not a guaranteed answer.",
                        "ایسی مثال دیں جو ڈیٹا سیٹ میں نہیں تھی۔ یہ پیش گوئی ہے، یقینی جواب نہیں۔",
                      )}
                    </p>
                  </div>
                </div>
                {!prediction && <div className="next-step-card lab-action-hint"><strong>{t("Next: try a new example the model has not seen.", "اگلا قدم: ایسی نئی مثال آزمائیں جو ماڈل نے نہیں دیکھی۔")}</strong></div>}
                {(dataset.kind === "images" || dataset.kind === "audio") && (
                  <label className="dataset-prediction-upload">
                    {dataset.kind === "images"
                      ? t("Choose a picture to test", "ٹیسٹ کے لیے تصویر چنیں")
                      : t("Choose a sound to test", "ٹیسٹ کے لیے آواز چنیں")}
                    <input
                      type="file"
                      disabled={predicting}
                      accept={
                        dataset.kind === "images"
                          ? "image/png,image/jpeg,image/webp"
                          : ".wav,.mp3,.ogg,audio/wav,audio/mpeg,audio/ogg"
                      }
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void predictFile(file);
                        event.target.value = "";
                      }}
                    />
                  </label>
                )}
                {dataset.kind === "text" && (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (sentence.trim())
                        predict({
                          id: "prediction",
                          label: "",
                          name: sentence.slice(0, 60),
                          text: sentence.trim(),
                        });
                    }}
                  >
                    <label>
                      {t("New sentence", "نیا جملہ")}
                      <textarea
                        required
                        maxLength={2000}
                        rows={3}
                        value={sentence}
                        disabled={predicting}
                        onChange={(event) => {
                          setSentence(event.target.value);
                          setPrediction(null);
                        }}
                      />
                    </label>
                    <p className="dataset-small-note">
                      {t(
                        "This model recognises word patterns. It does not understand language like a person.",
                        "یہ ماڈل الفاظ کے نمونے پہچانتا ہے۔ یہ انسان کی طرح زبان نہیں سمجھتا۔",
                      )}
                    </p>
                    <button type="submit" disabled={predicting}>
                      {t("Predict category", "زمرے کی پیش گوئی کریں")}{" "}
                      <span aria-hidden="true">{ur ? "←" : "→"}</span>
                    </button>
                  </form>
                )}
                {dataset.kind === "table" && (
                  <form noValidate
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (predicting) return;
                      setSubmitted(true);
                      const invalid = checked.find(field => field.problem);
                      if (invalid) {
                        document.getElementById("predict-" + invalid.index)?.focus();
                        return;
                      }
                      predict({
                        id: "prediction",
                        label: "",
                        name: t("New row", "نئی قطار"),
                        values: dataset.columns!.map(
                          (_, index) => values[index]?.trim() ?? "",
                        ),
                      });
                    }}
                  >
                    <p>
                      {t(
                        "Enter the input values only. The model will estimate the answer column.",
                        "صرف ان پٹ کی قدریں دیں۔ ماڈل جواب کے کالم کا اندازہ لگائے گا۔",
                      )}
                    </p>
                    <div className="dataset-predict-fields">
                      {checked.map(({index, numeric, min, max, choices, problem}) => {
                        const invalid = Boolean(problem && (submitted || values[index] !== undefined));
                        const props = {
                          id: "predict-" + index, required: true, disabled: predicting,
                          value: values[index] ?? "", "aria-invalid": invalid,
                          "aria-describedby": "hint-" + index,
                          onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
                            const next = event.currentTarget.value;
                            setValues(previous => ({ ...previous, [index]: next }));
                            setPrediction(null);
                          }
                        };
                        return <label key={index}>
                          <bdi>{dataset.columns![index]}</bdi>
                          {numeric ? <input {...props} inputMode="decimal" placeholder={String(min)} />
                            : <select {...props}><option value="">{t("Choose a value", "قدر منتخب کریں")}</option>
                              {choices.map(choice => <option key={choice}>{choice}</option>)}</select>}
                          <small id={"hint-" + index}>
                            {numeric && <span>{t("Training range", "تربیتی حد")} <bdi>{min} – {max}</bdi></span>}
                            {invalid && <strong role="alert">{problem}</strong>}
                          </small>
                        </label>;
                      })}
                    </div>
                    <button type="submit" disabled={predicting}>
                      {predicting ? t("Predicting…", "حساب جاری ہے…") : t("Predict category", "زمرے کی پیش گوئی کریں")}
                    </button>
                  </form>
                )}
                {predicting && (
                  <p role="status">
                    {t(
                      "Preparing the prediction · about 5 seconds",
                      "پیش گوئی حساب سے نکل رہی ہے…",
                    )}
                  </p>
                )}
                {prediction && best && (
                  <div className="dataset-prediction-result" role="status">
                    {prediction.data &&
                      (dataset.kind === "images" ? (
                        <img
                          src={prediction.data}
                          alt={t("New test picture", "نئی ٹیسٹ تصویر")}
                          width={96}
                          height={96}
                        />
                      ) : (
                        <audio controls src={prediction.data} />
                      ))}
                    <div>
                      <p>{prediction.automatic ? t("Prediction on a held-out test example", "علیحدہ ٹیسٹ مثال پر پیش گوئی") : t("Model's prediction", "ماڈل کی پیش گوئی")}</p>
                      <h3>
                        <bdi>{best[0]}</bdi> · {percent(best[1])}
                      </h3>
                      {prediction.inputs && <p>{fields.map(({index}) =>
                        <bdi key={index}>{dataset.columns![index]} = {prediction.inputs?.[index]} </bdi>)}</p>}
                      <ul>
                        {Object.entries(prediction.scores).sort((a,b) => b[1]-a[1]).map(
                          ([label, value]) => (
                            <li key={label}>
                              <bdi>{label}</bdi>: {percent(value)}{" "}
                              {t("model score", "ماڈل اسکور")}
                            </li>
                          ),
                        )}
                      </ul>
                      <p className="dataset-small-note">
                        {t(
                          "A model score is not a guarantee. Test it with varied, independent examples.",
                          "ماڈل اسکور ضمانت نہیں۔ مختلف اور آزاد مثالوں سے جانچیں۔",
                        )}
                      </p>
                    </div>
                    <button type="button" onClick={finishLab}>{t("Done", "مکمل")}</button>
                  </div>
                )}
              </section>
            )}
          </>
        )}
        {error && (
          <p className="dataset-builder-message" role="alert">
            {error}
          </p>
        )}
        {runs.length > 0 && (
          <details className="dataset-panel">
            <summary>
              {t("Compare saved training runs", "محفوظ ٹریننگز کا موازنہ")}
            </summary>
            <div className="dataset-table-scroll">
              <table className="image-training-table" dir="ltr">
                <thead>
                  <tr>
                    <th>{t("Dataset", "ڈیٹا سیٹ")}</th>
                    <th>{t("Model", "ماڈل")}</th>
                    <th>{t("Train", "ٹریننگ")}</th>
                    <th>{t("Validation", "ویلیڈیشن")}</th>
                    <th>{t("Test", "ٹیسٹ")}</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run) => (
                    <tr key={run.id}>
                      <td>
                        <bdi>{run.datasetName}</bdi> v{run.version}
                      </td>
                      <td>
                        {algorithms.find(item => item.id === run.settings.model)?.name[language] ?? run.settings.model}
                      </td>
                      <td>{percent(run.accuracy.train)}</td>
                      <td>{percent(run.accuracy.validation)}</td>
                      <td>{percent(run.accuracy.test)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(runsKey());
                setRuns([]);
              }}
            >
              {t(
                "Clear history on this account",
                "اس اکاؤنٹ کی تاریخ صاف کریں",
              )}
            </button>
          </details>
        )}
      </main>
    </div>
  );
}
