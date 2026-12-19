import { readAccessSession } from "../access/preview-access";
// Training workspace for image datasets (SRS FR-TRN-001..008). It sends the saved Dataset Builder
// pictures to the local training service and shows the numbers that service measured. Owner: Majid.
import { useEffect, useRef, useState } from "react";
import { blocking, problems, type Dataset } from "../../../../packages/widgets/dataset-builder/src/index";
import { CourseBack } from "../../CourseBack";
import { CourseHeader } from "../../CourseInterface";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { datasetOwnerKey, listDatasets, selectedTrainingDataset, shrink } from "../dataset-builder/store";
import "../guided-learning/model-lab.css";
import "../dataset-builder/dataset-builder.css";
import "./image-training.css";


type Model = "logistic_regression" | "neural_network" | "knn";
type Settings = { model: Model; epochs: number; hidden_units: number; neighbours: number; seed: number };
type Result = {
  labels: string[]; model: Model; sizes: { train: number; validation: number; test: number };
  accuracy: { train: number; validation: number | null; test: number };
  confusion: number[][]; mistakes: { id: string; label: string; predicted: string; confidence: number }[];
  loss: number[]; seconds: number;
};
type Status = { id: string; state: "running" | "done" | "failed"; epoch: number; total: number; result: Result | null; error: string };
type Run = {
  id: string; jobId: string; when: number; dataset: string; datasetName: string; version: number;
  settings: Settings; accuracy: Result["accuracy"]; seconds: number;
};
const runsKey = () => "learnai-image-runs." + datasetOwnerKey();
const loadRuns = (): Run[] => { try { return JSON.parse(localStorage.getItem(runsKey()) ?? "[]"); } catch { return []; } };
const pct = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)}%`);

export function ImageTraining() {
  const connection = readAccessSession()?.remote;
  const SERVICE = connection ? connection.server.replace(/\/$/, "") + "/training" : "http://127.0.0.1:8000";
  const authHeaders: Record<string, string> = connection ? { Authorization: `Bearer ${connection.token}` } : {};
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  const t = (en: string, urdu: string) => (ur ? urdu : en);
  const [datasets, setDatasets] = useState<Dataset[] | null>(null);
  const [datasetId, setDatasetId] = useState("");
  const [settings, setSettings] = useState<Settings>({ model: "logistic_regression", epochs: 30, hidden_units: 32, neighbours: 3, seed: 42 });
  const [status, setStatus] = useState<Status | null>(null);
  const [state, setState] = useState<"idle" | "running" | "offline" | "rejected" | "failed">("idle");
  const [rejected, setRejected] = useState("");
  const [runs, setRuns] = useState<Run[]>(loadRuns);
  const [pick, setPick] = useState<{ label: string; scores: Record<string, number>; src: string } | null>(null);
  const running = useRef(false);
  const used = useRef<Dataset | null>(null);

  useEffect(() => { void listDatasets().then((list) => { setDatasets(list); setDatasetId(list.find(d => d.id === selectedTrainingDataset())?.id ?? list.find((d) => blocking(problems(d)).length === 0)?.id ?? list[0]?.id ?? ""); }).catch(() => setDatasets([])); }, []);
  const dataset = datasets?.find((d) => d.id === datasetId) ?? null;
  const blockers = dataset ? blocking(problems(dataset)) : [];

  async function train() {
    if (!dataset || running.current || blockers.length) return;
    running.current = true; used.current = dataset;
    setState("running"); setStatus(null); setPick(null); setRejected("");
    try {
      const response = await fetch(SERVICE + "/image-train", {
        method: "POST", headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ settings, items: dataset.images.map((i) => ({ id: i.id, label: i.label, split: i.split, data: i.data })) }),
        signal: AbortSignal.timeout(30_000),
      });
      if (response.status === 422) { setRejected(String((await response.json()).detail ?? "")); setState("rejected"); return; }
      if (!response.ok) { setState("failed"); return; }
      let current: Status = await response.json();
      while (current.state === "running") {
        setStatus(current);
        await new Promise((r) => setTimeout(r, 400));
        current = await (await fetch(`${SERVICE}/image-train/${current.id}`, { signal: AbortSignal.timeout(10_000), headers: authHeaders })).json();
      }
      setStatus(current);
      if (current.state !== "done" || !current.result) { setState("failed"); return; }
      const run: Run = { id: crypto.randomUUID(), jobId: current.id, when: Date.now(), dataset: dataset.id, datasetName: dataset.name, version: dataset.version, settings, accuracy: current.result.accuracy, seconds: current.result.seconds };
      const next = [run, ...loadRuns()].slice(0, 20);
      try { localStorage.setItem(runsKey(), JSON.stringify(next)); } catch { /* a full store only loses history */ }
      setRuns(next); setState("idle");
    } catch (error) {
      setState(error instanceof TypeError || (error as Error).name === "TimeoutError" ? "offline" : "failed");
    } finally { running.current = false; }
  }

  async function testOne(file: File) {
    if (!status?.result) return;
    const data = await shrink(file);
    if (!data) { setRejected("unsupported-image"); setState("rejected"); return; }
    try {
      const reply = await fetch(`${SERVICE}/image-train/${status.id}/predict`, { method: "POST", headers: { ...authHeaders, "Content-Type": "application/json" }, body: JSON.stringify({ images: [data] }) });
      if (!reply.ok) { setState("failed"); return; }
      const [one] = await reply.json();
      setPick({ ...one, src: data });
    } catch { setState("offline"); }
  }

  const result = status?.state === "done" ? status.result : null;
  const thumb = (id: string) => used.current?.images.find((i) => i.id === id)?.data;
  const reason = (code: string) => code === "unsupported-image" || code === "unreadable-image" ? t("One picture could not be read. Remove it in the Dataset Builder.", "ایک تصویر پڑھی نہیں جا سکی۔ اسے ڈیٹا سیٹ بلڈر میں ہٹا دیں۔")
    : code === "need-two-categories" ? t("Add at least two categories.", "کم از کم دو زمرے بنائیں۔")
    : code.startsWith("too-few-training") ? t(`“${code.split(":")[1]}” needs more pictures.`, `“${code.split(":")[1]}” کو مزید تصاویر چاہییں۔`)
    : code.startsWith("no-test") ? t("Split the data again so every category has test pictures.", "ڈیٹا دوبارہ تقسیم کریں تاکہ ہر زمرے میں ٹیسٹ تصاویر ہوں۔")
    : t("The data cannot be used yet. Check it in the Dataset Builder.", "ڈیٹا ابھی استعمال نہیں ہو سکتا۔ ڈیٹا سیٹ بلڈر میں جانچیں۔");

  return (
    <div className="app-shell course-shell" dir={ur ? "rtl" : "ltr"} lang={language}>
      <CourseHeader />
      <main className="course-main model-lab training-lab image-training">
        <CourseBack href="#/home" />
        <h1>{t("Train on your pictures", "اپنی تصاویر پر ٹریننگ")}</h1>
        <p>{t("Pick a saved dataset, choose a model, train it, then see how it does on test pictures it has never seen.", "محفوظ ڈیٹا سیٹ چنیں، ماڈل چنیں، ٹرین کریں، پھر دیکھیں کہ نئی ٹیسٹ تصاویر پر یہ کیسا کام کرتا ہے۔")}</p>

        {datasets && datasets.length === 0 && <p>{t("You have no datasets yet.", "آپ کے پاس ابھی کوئی ڈیٹا سیٹ نہیں۔")} <a href="#/dataset-builder">{t("Open the Dataset Builder", "ڈیٹا سیٹ بلڈر کھولیں")}</a></p>}

        {dataset && (
          <div className="model-lab-workbench">
            <form className="model-lab-controls" onSubmit={(e) => { e.preventDefault(); void train(); }}>
              <h2>{t("Settings", "ترتیبات")}</h2>
              <label>{t("Dataset", "ڈیٹا سیٹ")}
                <select value={datasetId} onChange={(e) => setDatasetId(e.target.value)}>
                  {datasets!.map((d) => <option key={d.id} value={d.id}>{d.name} (v{d.version})</option>)}
                </select>
              </label>
              <label>{t("Model", "ماڈل")}
                <select value={settings.model} onChange={(e) => setSettings({ ...settings, model: e.target.value as Model })}>
                  <option value="logistic_regression">{t("Logistic regression", "لاجسٹک ریگریشن")}</option>
                  <option value="knn">{t("Nearest neighbours", "قریب ترین پڑوسی")}</option>
                  <option value="neural_network">{t("Small neural network", "چھوٹا نیورل نیٹ ورک")}</option>
                </select>
              </label>
              {settings.model === "neural_network" && (<>
                <label>{t("Training passes (epochs)", "تربیتی باریاں")}<input type="range" min={1} max={100} value={settings.epochs} onChange={(e) => setSettings({ ...settings, epochs: e.target.valueAsNumber })} /><output>{settings.epochs}</output></label>
                <label>{t("Neurons", "نیورون")}<input type="range" min={2} max={128} value={settings.hidden_units} onChange={(e) => setSettings({ ...settings, hidden_units: e.target.valueAsNumber })} /><output>{settings.hidden_units}</output></label>
              </>)}
              {settings.model === "knn" && <label>{t("Neighbours to ask", "پوچھنے والے پڑوسی")}<input type="range" min={1} max={15} value={settings.neighbours} onChange={(e) => setSettings({ ...settings, neighbours: e.target.valueAsNumber })} /><output>{settings.neighbours}</output></label>}
              {blockers.length > 0 && (
                <div className="training-lab-notice" role="alert">
                  <strong>{t("Fix this first", "پہلے اسے ٹھیک کریں")}</strong>
                  <p>{t("Training needs two or more categories with ten or more pictures each, and a train/validation/test split.", "ٹریننگ کے لیے دو یا زیادہ زمرے، ہر ایک میں دس یا زیادہ تصاویر، اور ٹرین/ویلیڈیشن/ٹیسٹ تقسیم چاہیے۔")}</p>
                  <a href="#/dataset-builder">{t("Open the Dataset Builder", "ڈیٹا سیٹ بلڈر کھولیں")}</a>
                </div>
              )}
              <div className="model-lab-actions">
                <button type="submit" className="primary" disabled={state === "running" || blockers.length > 0}>
                  {state === "running" ? t("Training…", "ٹریننگ جاری ہے…") : t("Train model", "ماڈل ٹرین کریں")}
                </button>
              </div>
            </form>
            <section className="model-lab-overview" aria-live="polite">
              <h2>{t("Results", "نتائج")}</h2>
              {state === "running" && status && <><progress max={status.total} value={status.epoch} /> <p>{status.epoch} / {status.total} {settings.model === "neural_network" ? t("passes done", "باریاں مکمل") : ""}</p></>}
              {state === "running" && !status && <p>{t("Starting…", "شروع ہو رہا ہے…")}</p>}
              {result ? (<>
                <dl>
                  <div><dt>{t(`Training accuracy (${result.sizes.train})`, `ٹریننگ درستگی (${result.sizes.train})`)}</dt><dd>{pct(result.accuracy.train)}</dd></div>
                  <div><dt>{t(`Validation accuracy (${result.sizes.validation})`, `ویلیڈیشن درستگی (${result.sizes.validation})`)}</dt><dd>{pct(result.accuracy.validation)}</dd></div>
                  <div><dt>{t(`Test accuracy (${result.sizes.test})`, `ٹیسٹ درستگی (${result.sizes.test})`)}</dt><dd>{pct(result.accuracy.test)}</dd></div>
                </dl>
                {result.accuracy.train - result.accuracy.test > 0.2 && <p>⚠ {t("Much better on training than on test pictures. The model may have memorised them. Try more pictures or a simpler model.", "ٹریننگ پر ٹیسٹ سے کہیں بہتر ہے۔ ماڈل نے شاید تصاویر یاد کر لی ہیں۔ مزید تصاویر یا سادہ ماڈل آزمائیں۔")}</p>}
                <h3>{t("Which test pictures were mixed up", "ٹیسٹ کی کون سی تصاویر الجھیں")}</h3>
                <table className="image-training-table">
                  <thead><tr><th>{t("Real ↓ / Guessed →", "اصل ↓ / اندازہ →")}</th>{result.labels.map((l) => <th key={l}>{l}</th>)}</tr></thead>
                  <tbody>{result.confusion.map((row, i) => <tr key={i}><th>{result.labels[i]}</th>{row.map((n, j) => <td key={j} className={i === j ? "right" : n ? "wrong" : ""}>{n}</td>)}</tr>)}</tbody>
                </table>
                {result.mistakes.length === 0 ? <p>{t("No mistakes on the test pictures.", "ٹیسٹ تصاویر میں کوئی غلطی نہیں۔")}</p> : (
                  <ul className="image-training-mistakes">
                    {result.mistakes.map((m) => <li key={m.id}>{thumb(m.id) && <img src={thumb(m.id)} alt="" width={64} height={64} />}<span>{t(`Was ${m.label}, guessed ${m.predicted} (${pct(m.confidence)} sure)`, `اصل ${m.label}، اندازہ ${m.predicted} (${pct(m.confidence)} یقین)`)}</span></li>)}
                  </ul>
                )}
                {result.loss.length > 1 && (() => { const hi = Math.max(...result.loss), lo = 0, span = hi || 1;
                  return <figure><svg viewBox="0 0 200 60" role="img" aria-label={t("Loss going down", "نقصان کم ہوتا ہوا")}><polyline className="training-lab-loss" points={result.loss.map((v, i) => `${(i / (result.loss.length - 1)) * 196 + 2},${56 - ((v - lo) / span) * 52}`).join(" ")} /></svg><figcaption>{t("Error while learning (lower is better)", "سیکھتے وقت غلطی (کم بہتر ہے)")}</figcaption></figure>; })()}
                <h3>{t("Try a new picture", "نئی تصویر آزمائیں")}</h3>
                <input type="file" accept="image/png,image/jpeg,image/webp" aria-label={t("Choose a picture to test", "ٹیسٹ کے لیے تصویر چنیں")} onChange={(e) => { const f = e.target.files?.[0]; if (f) void testOne(f); e.target.value = ""; }} />
                {pick && <div className="image-training-pick"><img src={pick.src} alt="" width={64} height={64} /><div><strong>{t("Guess:", "اندازہ:")} {pick.label}</strong><ul>{Object.entries(pick.scores).map(([l, s]) => <li key={l}>{l}: {pct(s)}</li>)}</ul></div></div>}
              </>) : state !== "running" && <p>{t("No model trained yet.", "ابھی کوئی ماڈل ٹرین نہیں ہوا۔")}</p>}
            </section>
          </div>
        )}

        {state === "offline" && (
          <div className="training-lab-notice" role="alert">
            <strong>{t("Could not reach your school server.", "اسکول سرور سے رابطہ نہیں ہو رہا۔")}</strong>
            <p>{t("Ask your teacher to open LearnAI and press Start school server. Stay on the same Wi-Fi, then try Train again. Your datasets are safe.", "استاد سے کہیں LearnAI میں اسکول سرور شروع کریں۔ اسی وائی فائی سے جڑیں اور ٹرین کا بٹن دوبارہ دبائیں۔ آپ کے ڈیٹا سیٹ محفوظ ہیں۔")}</p>
          </div>
        )}
        {state === "rejected" && <div className="training-lab-notice" role="alert"><strong>{reason(rejected)}</strong></div>}
        {state === "failed" && <div className="training-lab-notice" role="alert"><strong>{t("Training did not finish. Change a setting and try again.", "ٹریننگ مکمل نہیں ہوئی۔ کوئی ترتیب بدل کر دوبارہ کوشش کریں۔")}</strong></div>}

        {runs.length > 0 && (
          <section aria-label={t("Saved runs", "محفوظ ٹریننگ")}>
            <h2>{t("Compare your runs", "اپنی ٹریننگز کا موازنہ")}</h2>
            <table className="image-training-table">
              <thead><tr><th>{t("Dataset", "ڈیٹا سیٹ")}</th><th>{t("Model and settings", "ماڈل اور ترتیبات")}</th><th>{t("Train", "ٹرین")}</th><th>{t("Validation", "ویلیڈیشن")}</th><th>{t("Test", "ٹیسٹ")}</th></tr></thead>
              <tbody>{runs.map((r) => <tr key={r.id}>
                <td><bdi>{r.datasetName}</bdi> v{r.version}</td>
                <td>{r.settings.model === "neural_network" ? `${t("Neural network", "نیورل نیٹ ورک")} · ${r.settings.epochs} · ${r.settings.hidden_units}` : r.settings.model === "knn" ? `${t("Neighbours", "پڑوسی")} · k=${r.settings.neighbours}` : t("Logistic regression", "لاجسٹک ریگریشن")}</td>
                <td>{pct(r.accuracy.train)}</td><td>{pct(r.accuracy.validation)}</td><td><strong>{pct(r.accuracy.test)}</strong></td>
              </tr>)}</tbody>
            </table>
            <button type="button" onClick={() => { localStorage.removeItem(runsKey()); setRuns([]); }}>{t("Clear history", "تاریخ صاف کریں")}</button>
          </section>
        )}
      </main>
    </div>
  );
}
