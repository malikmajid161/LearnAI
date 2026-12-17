// Trains real scikit-learn and PyTorch models through the local training service. Owner: Majid.
import { useRef, useState } from "react";
import { CourseBack } from "../../CourseBack";
import { CourseHeader } from "../../CourseInterface";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import "../guided-learning/model-lab.css";
import "./training-lab.css";

type Algorithm = "logistic_regression" | "decision_tree" | "neural_network";
type Dataset = "moons" | "circles" | "blobs";
type Result = {
  library: string;
  train_size: number;
  test_size: number;
  train_accuracy: number;
  test_accuracy: number;
  confusion: number[][];
  loss_history: number[];
  test_points: { x: number; y: number; label: number; predicted: number }[];
  seconds: number;
};
const SERVICE = "http://127.0.0.1:8000";
const initial = {
  dataset: "moons" as Dataset,
  algorithm: "logistic_regression" as Algorithm,
  noise: 0.2,
  max_depth: 4,
  hidden_units: 16,
  epochs: 120,
};

function scale(values: number[], from: number, to: number) {
  const min = Math.min(...values),
    span = Math.max(...values) - min || 1;
  return (value: number) => from + ((value - min) / span) * (to - from);
}

export function TrainingLab() {
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  const t = (en: string, urdu: string) => (ur ? urdu : en);
  const [settings, setSettings] = useState(initial);
  const [result, setResult] = useState<Result | null>(null);
  const [status, setStatus] = useState<"idle" | "running" | "offline" | "failed">("idle");
  const running = useRef(false);

  async function run() {
    if (running.current) return;
    running.current = true;
    setStatus("running");
    setResult(null);
    try {
      const response = await fetch(SERVICE + "/train", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
        signal: AbortSignal.timeout(60_000),
      });
      if (!response.ok) {
        setStatus("failed");
        return;
      }
      setResult((await response.json()) as Result);
      setStatus("idle");
    } catch {
      setStatus("offline");
    } finally {
      running.current = false;
    }
  }
  function change(patch: Partial<typeof initial>) {
    setSettings((value) => ({ ...value, ...patch }));
  }
  const percent = (value: number) => `${Math.round(value * 100)}%`;
  const px = result && scale(result.test_points.map((p) => p.x), 16, 304);
  const py = result && scale(result.test_points.map((p) => p.y), 224, 16);
  const loss = result?.loss_history ?? [];
  const lx = scale([0, Math.max(1, loss.length - 1)], 16, 304);
  const ly = scale([0, ...loss], 144, 16);

  return (
    <div className="app-shell course-shell" dir={ur ? "rtl" : "ltr"} lang={language}>
      <CourseHeader />
      <main className="course-main model-lab training-lab">
        <CourseBack href="#/home" />
        <h1>{t("Training Lab", "ٹریننگ لیب")}</h1>
        <p>{t(
          "Train a real model on this computer. Pick a dataset and a model, run it, then test it on examples it never saw.",
          "اسی کمپیوٹر پر ایک اصلی ماڈل ٹرین کریں۔ ڈیٹا اور ماڈل چنیں، اسے چلائیں، پھر ایسی مثالوں پر جانچیں جو اس نے کبھی نہیں دیکھیں۔",
        )}</p>
        <div className="model-lab-workbench">
          <form className="model-lab-controls" onSubmit={(event) => { event.preventDefault(); void run(); }}>
            <h2>{t("Training controls", "تربیت کے اختیارات")}</h2>
            <label>
              {t("Dataset", "ڈیٹا سیٹ")}
              <select value={settings.dataset} onChange={(e) => change({ dataset: e.target.value as Dataset })}>
                <option value="blobs">{t("Two groups (easy)", "دو گروہ (آسان)")}</option>
                <option value="moons">{t("Two moons (medium)", "دو چاند (درمیانہ)")}</option>
                <option value="circles">{t("Circle inside a circle (hard)", "دائرے کے اندر دائرہ (مشکل)")}</option>
              </select>
            </label>
            <label>
              {t("Model", "ماڈل")}
              <select value={settings.algorithm} onChange={(e) => change({ algorithm: e.target.value as Algorithm })}>
                <option value="logistic_regression">{t("Logistic regression (scikit-learn)", "لاجسٹک ریگریشن (scikit-learn)")}</option>
                <option value="decision_tree">{t("Decision tree (scikit-learn)", "ڈسیژن ٹری (scikit-learn)")}</option>
                <option value="neural_network">{t("Neural network (PyTorch)", "نیورل نیٹ ورک (PyTorch)")}</option>
              </select>
            </label>
            <label>
              {t("Noise in the data", "ڈیٹا میں شور")}
              <input type="range" min={0} max={0.6} step={0.05} value={settings.noise} onChange={(e) => change({ noise: e.target.valueAsNumber })} />
              <output>{settings.noise.toFixed(2)}</output>
            </label>
            {settings.algorithm === "decision_tree" && (
              <label>
                {t("Tree depth", "ٹری کی گہرائی")}
                <input type="range" min={1} max={15} value={settings.max_depth} onChange={(e) => change({ max_depth: e.target.valueAsNumber })} />
                <output>{settings.max_depth}</output>
              </label>
            )}
            {settings.algorithm === "neural_network" && (<>
              <label>
                {t("Neurons per layer", "ہر تہہ میں نیورون")}
                <input type="range" min={2} max={64} value={settings.hidden_units} onChange={(e) => change({ hidden_units: e.target.valueAsNumber })} />
                <output>{settings.hidden_units}</output>
              </label>
              <label>
                {t("Training passes (epochs)", "تربیتی باریاں (epochs)")}
                <input type="range" min={1} max={400} value={settings.epochs} onChange={(e) => change({ epochs: e.target.valueAsNumber })} />
                <output>{settings.epochs}</output>
              </label>
            </>)}
            <div className="model-lab-actions">
              <button type="submit" className="primary" disabled={status === "running"}>
                {status === "running" ? t("Training…", "ٹریننگ جاری ہے…") : t("Train model", "ماڈل ٹرین کریں")}
              </button>
              <button type="button" disabled={status === "running"} onClick={() => { setSettings(initial); setResult(null); setStatus("idle"); }}>
                {t("Reset", "دوبارہ شروع کریں")}
              </button>
            </div>
          </form>
          <section className="model-lab-overview" aria-live="polite">
            <h2>{t("Results", "نتائج")}</h2>
            {result ? (<>
              <p><bdi>{result.library}</bdi> · <bdi>{result.seconds}s</bdi></p>
              <dl>
                <div><dt>{t(`Training accuracy (${result.train_size} examples)`, `ٹریننگ کی درستگی (${result.train_size} مثالیں)`)}</dt><dd>{percent(result.train_accuracy)}</dd></div>
                <div><dt>{t(`Test accuracy (${result.test_size} unseen)`, `ٹیسٹ کی درستگی (${result.test_size} نئی)`)}</dt><dd>{percent(result.test_accuracy)}</dd></div>
              </dl>
            </>) : (
              <p>{t("No model trained yet.", "ابھی کوئی ماڈل ٹرین نہیں ہوا۔")}</p>
            )}
          </section>
        </div>
        {status === "offline" && (
          <div className="training-lab-notice" role="alert">
            <strong>{t("The training service is not running.", "ٹریننگ سروس نہیں چل رہی۔")}</strong>
            <p>{t("Ask your teacher to start it on this computer, then try again. All other lessons keep working.", "اپنے استاد سے کہیں کہ اسے اس کمپیوٹر پر چلائیں، پھر دوبارہ کوشش کریں۔ باقی تمام اسباق چلتے رہیں گے۔")}</p>
            <details>
              <summary>{t("For the teacher", "استاد کے لیے")}</summary>
              <code dir="ltr">cd services/training && python -m uvicorn app.main:app --port 8000</code>
            </details>
          </div>
        )}
        {status === "failed" && (
          <div className="training-lab-notice" role="alert">
            <strong>{t("Training did not finish. Change a setting and try again.", "ٹریننگ مکمل نہیں ہوئی۔ کوئی ترتیب بدل کر دوبارہ کوشش کریں۔")}</strong>
          </div>
        )}
        {result && px && py && (
          <div className="model-lab-results">
            <article>
              <h2>{t("Test examples", "ٹیسٹ کی مثالیں")}</h2>
              <svg viewBox="0 0 320 240" role="img" aria-label={t("Test examples coloured by their real label; mistakes have a red ring", "ٹیسٹ کی مثالیں اصل لیبل کے رنگ میں؛ غلطیوں پر سرخ دائرہ ہے")}>
                {result.test_points.map((p, i) => (
                  <circle key={i} cx={px(p.x)} cy={py(p.y)} r={5} className={`training-lab-point label-${p.label}${p.label !== p.predicted ? " wrong" : ""}`} />
                ))}
              </svg>
              <p>{t("Colour is the real label. A red ring means the model got it wrong.", "رنگ اصل لیبل ہے۔ سرخ دائرے کا مطلب ہے کہ ماڈل نے غلطی کی۔")}</p>
            </article>
            <article>
              <h2>{t("Confusion matrix", "کنفیوژن میٹرکس")}</h2>
              <table>
                <caption>{t("Actual rows × predicted columns", "اصل قطاریں × پیش گوئی کے کالم")}</caption>
                <thead><tr><td></td><th scope="col">A</th><th scope="col">B</th></tr></thead>
                <tbody>{result.confusion.map((row, actual) => (
                  <tr key={actual}><th scope="row">{actual ? "B" : "A"}</th>{row.map((count, i) => <td key={i}>{count}</td>)}</tr>
                ))}</tbody>
              </table>
            </article>
            {loss.length > 1 && (
              <article>
                <h2>{t("Loss while learning", "سیکھنے کے دوران loss")}</h2>
                <svg viewBox="0 0 320 160" role="img" aria-label={t(`Loss went from ${loss[0].toFixed(2)} to ${loss.at(-1)!.toFixed(2)}`, `loss ‏${loss[0].toFixed(2)} سے ${loss.at(-1)!.toFixed(2)} تک گیا`)}>
                  <polyline className="training-lab-loss" points={loss.map((value, i) => `${lx(i)},${ly(value)}`).join(" ")} />
                </svg>
                <p>{t("Loss measures how wrong the network is. Each pass adjusts its weights to make this smaller.", "loss بتاتا ہے کہ نیٹ ورک کتنا غلط ہے۔ ہر باری میں اس کے weights بدلتے ہیں تاکہ یہ کم ہو۔")}</p>
              </article>
            )}
          </div>
        )}
        <section>
          <h2>{t("Try this", "یہ آزمائیں")}</h2>
          <ol>
            <li>{t("Choose the circle dataset with logistic regression. Why does a straight line fail?", "دائرے والا ڈیٹا لاجسٹک ریگریشن کے ساتھ چلائیں۔ سیدھی لکیر کیوں ناکام ہوتی ہے؟")}</li>
            <li>{t("Keep the data and switch to the neural network. What changed?", "ڈیٹا وہی رکھیں اور نیورل نیٹ ورک چنیں۔ کیا بدلا؟")}</li>
            <li>{t("Use a decision tree with depth 15 and high noise. Compare training and test accuracy. Which lesson idea is this?", "زیادہ شور کے ساتھ گہرائی 15 کا ڈسیژن ٹری چلائیں۔ ٹریننگ اور ٹیسٹ کی درستگی کا موازنہ کریں۔ یہ کس سبق کی بات ہے؟")} <a href="#/lesson/4.3">4.3</a></li>
          </ol>
        </section>
      </main>
    </div>
  );
}
