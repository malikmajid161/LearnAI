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
};
type Result = {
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
  const [datasets, setDatasets] = useState<Collection[]>([]),
    [datasetId, setDatasetId] = useState("");
  const [settings, setSettings] = useState<Settings>({
    model: "logistic_regression",
    epochs: 30,
    hidden_units: 32,
    neighbours: 3,
    seed: 42,
  });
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
      data?: string;
      text?: string;
    } | null>(null),
    [predicting, setPredicting] = useState(false);
  const worker = useRef<Worker | null>(null),
    generation = useRef(0),
    used = useRef<Collection | null>(null),
    pending = useRef<Example | null>(null),
    running = useRef(false);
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
  const issues = useMemo(
    () => (dataset ? collectionIssues(dataset) : []),
    [dataset],
  );
  const modelTooLarge = Boolean(
    dataset &&
      ((settings.model === "knn" && dataset.examples.length > 1500) ||
        (settings.model === "neural_network" &&
          dataset.examples.length > 5000)),
  );
  function reset() {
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
      const active = new Worker(
        new URL("./training-worker.ts", import.meta.url),
        { type: "module" },
      );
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
        if (response.type === "progress") setProgress(response);
        else if (response.type === "done") {
          const measured = response.result as Result;
          setResult(measured);
          setTrained(true);
          setBusy(false);
          running.current = false;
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
          setPrediction({
            scores: response.scores,
            data: pending.current?.data,
            text: pending.current?.text,
          });
          setPredicting(false);
        } else {
          setBusy(false);
          setPredicting(false);
          running.current = false;
          setError(
            response.reason === "numerical"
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
    } catch {
      if (token === generation.current) {
        setBusy(false);
        running.current = false;
        setError(
          t(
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
  const kindName = (kind: Collection["kind"]) =>
    ({
      images: t("pictures", "تصاویر"),
      text: t("text", "متن"),
      table: t("table rows", "جدول کی قطاریں"),
      audio: t("sounds", "آوازیں"),
    })[kind];
  const best = prediction
    ? Object.entries(prediction.scores).sort((a, b) => b[1] - a[1])[0]
    : null;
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
            "Use your saved dataset to train a real category classifier, check its results, then try a new example.",
            "محفوظ ڈیٹا سے اصل زمرہ پہچاننے والا ماڈل ٹرین کریں، نتیجہ جانچیں، پھر نئی مثال آزمائیں۔",
          )}
        </p>
        <DataGuide />
        {!datasets.length && (
          <p>
            {t(
              "First make and split a dataset.",
              "پہلے ڈیٹا سیٹ بنائیں اور تقسیم کریں۔",
            )}{" "}
            <a href="#/dataset-builder">
              {t("Open Dataset Builder", "ڈیٹا سیٹ بلڈر کھولیں")}
            </a>
          </p>
        )}
        {dataset && (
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
                  <label>
                    {t("Dataset", "ڈیٹا سیٹ")}
                    <select
                      aria-label={t("Dataset", "ڈیٹا سیٹ")}
                      value={datasetId}
                      disabled={busy || predicting}
                      onChange={(event) => {
                        reset();
                        setDatasetId(event.target.value);
                        setValues({});
                        setSentence("");
                        setSettings((value) => ({
                          ...value,
                          model: "logistic_regression",
                        }));
                      }}
                    >
                      {datasets.map((item) => (
                        <option value={item.id} key={item.id}>
                          {item.name} · {kindName(item.kind)} ·{" "}
                          {item.examples.length.toLocaleString()}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p>
                    {dataset.examples.length.toLocaleString()}{" "}
                    {t("examples", "مثالیں")} · {dataset.categories.length}{" "}
                    {t("categories", "زمرے")} · v{dataset.version}
                  </p>
                  <label>
                    {t("Model", "ماڈل")}
                    <select
                      aria-label={t("Model", "ماڈل")}
                      disabled={busy}
                      value={settings.model}
                      onChange={(event) =>
                        setSettings({
                          ...settings,
                          model: event.target.value as ModelKind,
                        })
                      }
                    >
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
                  {dataset.examples.length > 1500 && (
                    <p className="dataset-small-note">
                      {t(
                        "All rows are used in their saved partitions. Neighbours is limited to 1,500 examples and neural networks to 5,000 so large files remain manageable. Use logistic regression for up to 100,000 CSV rows.",
                        "تمام قطاریں اپنے محفوظ حصوں میں استعمال ہوتی ہیں۔ پڑوسی ماڈل ۱٬۵۰۰ اور نیورل نیٹ ورک ۵٬۰۰۰ مثالوں تک ہے۔ ۱۰۰٬۰۰۰ CSV قطاروں کے لیے لاجسٹک ریگریشن چنیں۔",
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
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      predict({
                        id: "prediction",
                        label: "",
                        name: t("New row", "نئی قطار"),
                        values: dataset.columns!.map(
                          (_, index) => values[index] ?? "",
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
                      {dataset.featureColumns!.map((index) => (
                        <label key={index}>
                          <bdi>{dataset.columns![index]}</bdi>
                          <input
                            required
                            disabled={predicting}
                            value={values[index] ?? ""}
                            placeholder={
                              t("e.g. ", "مثلاً ") +
                              (
                                dataset.examples.find(
                                  (example) => example.split === "train",
                                )?.values?.[index] ?? ""
                              ).slice(0, 60)
                            }
                            maxLength={4000}
                            onChange={(event) => {
                              setValues((value) => ({
                                ...value,
                                [index]: event.target.value,
                              }));
                              setPrediction(null);
                            }}
                          />
                        </label>
                      ))}
                    </div>
                    <button type="submit" disabled={predicting}>
                      {t("Predict category", "زمرے کی پیش گوئی کریں")}{" "}
                      <span aria-hidden="true">{ur ? "←" : "→"}</span>
                    </button>
                  </form>
                )}
                {predicting && (
                  <p role="status">
                    {t(
                      "Computing the prediction…",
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
                      <p>{t("Model's prediction", "ماڈل کی پیش گوئی")}</p>
                      <h3>
                        <bdi>{best[0]}</bdi>
                      </h3>
                      <ul>
                        {Object.entries(prediction.scores).map(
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
                        {run.settings.model === "knn"
                          ? t("Neighbours", "پڑوسی")
                          : run.settings.model === "neural_network"
                            ? t("Neural network", "نیورل نیٹ ورک")
                            : t("Logistic regression", "لاجسٹک ریگریشن")}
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
