import { useState } from "react";
import { CourseBack } from "../../CourseBack";
import { CourseHeader } from "../../CourseInterface";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import {
  classificationMetrics,
  fitPerceptron,
  fruitReference,
  fruitTraining,
  nearestClass,
} from "./computation";
import "./model-lab.css";

export function ModelLab() {
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  const t = (en: string, translation: string) => (ur ? translation : en);
  const label = (value: number) =>
    value ? t("Damaged", "خراب") : t("Sound", "درست");
  const [passes, setPasses] = useState(5);
  const [labelError, setLabelError] = useState(false);
  const [applied, setApplied] = useState({ passes: 5, labelError: false });
  const [sampleIndex, setSampleIndex] = useState(0);
  const training = applied.labelError
    ? fruitTraining.map((row, index) =>
        index % 4 === 0 ? { ...row, label: 1 - row.label } : row,
      )
    : fruitTraining;
  const model = fitPerceptron(training, applied.passes * training.length);
  const testLabels = fruitReference.map((row) => row.label);
  const comparisons = [
    {
      title: "1-NN",
      predictions: fruitReference.map((row) => nearestClass(training, row)),
    },
    { title: "Perceptron", predictions: fruitReference.map(model.predict) },
  ];
  const sample = fruitReference[sampleIndex];

  return (
    <div
      className="app-shell course-shell"
      dir={ur ? "rtl" : "ltr"}
      lang={language}
    >
      <CourseHeader />
      <main className="course-main model-lab">
        <CourseBack href="#/home" />
        <h1>{t("Compare two classifiers", "دو درجہ بندی ماڈلز کا موازنہ")}</h1>
        <p>
          {t(
            "Use the same labelled fruit measurements to compare 1-nearest neighbour and a perceptron. Both are evaluated on the same 24 held-out examples.",
            "ایک ہی لیبل شدہ ڈیٹا سے 1-nearest neighbour اور perceptron کا موازنہ کریں۔ دونوں کو انہی 24 الگ ٹیسٹ مثالوں پر جانچا جاتا ہے۔",
          )}
        </p>
        <form
          className="model-lab-controls"
          onSubmit={(event) => {
            event.preventDefault();
            setApplied({ passes, labelError });
          }}
        >
          <label>
            {t("Perceptron training passes", "پرسپٹرون کی تربیتی باریاں")}
            <input
              type="range"
              min={0}
              max={12}
              value={passes}
              onChange={(event) => setPasses(event.target.valueAsNumber)}
            />
            <output>{passes}</output>
          </label>
          <label>
            <input
              type="checkbox"
              checked={labelError}
              onChange={(event) => setLabelError(event.target.checked)}
            />
            {t(
              "Flip every fourth training label",
              "ہر چوتھا تربیتی لیبل الٹ دیں",
            )}
          </label>
          <button type="submit" className="primary">
            {t("Run comparison", "موازنہ چلائیں")}
          </button>
        </form>
        <section aria-label={t("Evaluation", "جانچ")}>
          <p role="status">
            {t("Last run", "آخری تجربہ")}
            {": "}
            {applied.passes} {t("training passes", "تربیتی باریاں")} ·{" "}
            {applied.labelError
              ? t("label errors on", "لیبل کی غلطیاں شامل")
              : t("original training labels", "اصل تربیتی لیبل")}
          </p>
          <label className="model-lab-sample">
            {t("Inspect a test example", "ایک ٹیسٹ مثال دیکھیں")}
            <select
              value={sampleIndex}
              onChange={(event) => setSampleIndex(Number(event.target.value))}
            >
              {fruitReference.map((row, index) => (
                <option key={row.id} value={index}>
                  {t("Example", "مثال")} {index + 1}
                </option>
              ))}
            </select>
          </label>
          <p>
            {t("Actual label", "اصل لیبل")}
            {": "}
            <strong>{label(sample.label)}</strong>
            {" · "}
            <bdi>
              x={sample.x.toFixed(2)}, y={sample.y.toFixed(2)}
            </bdi>
          </p>
          <div className="model-lab-results">
            {comparisons.map(({ title, predictions }) => {
              const metrics = classificationMetrics(testLabels, predictions);
              return (
                <article key={title}>
                  <h2>{title}</h2>
                  <p>
                    <strong>
                      {metrics.correct}/{metrics.total} ·{" "}
                      {Math.round(metrics.accuracy * 100)}%
                    </strong>{" "}
                    {t("test accuracy", "ٹیسٹ کی درستگی")}
                  </p>
                  <p>
                    {t(
                      "Prediction for selected example",
                      "منتخب مثال کی پیش گوئی",
                    )}
                    {": "}
                    <strong>{label(predictions[sampleIndex])}</strong>
                  </p>
                  <table>
                    <caption>
                      {t(
                        "Actual rows × predicted columns",
                        "اصل قطاریں × پیش گوئی کے کالم",
                      )}
                    </caption>
                    <thead>
                      <tr>
                        <td></td>
                        {[0, 1].map((value) => (
                          <th key={value} scope="col">
                            {label(value)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.matrix.map((row, actual) => (
                        <tr key={actual}>
                          <th scope="row">{label(actual)}</th>
                          {row.map((count, predicted) => (
                            <td key={predicted}>{count}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </article>
              );
            })}
          </div>
          <p>
            {t(
              "Try zero training passes. When you change only training passes, why can one model change while 1-NN stays the same? Then run once with flipped labels and inspect the mistakes.",
              "صفر تربیتی باری آزمائیں۔ صرف باریوں کی تعداد بدلنے سے ایک ماڈل کیوں بدل سکتا ہے جبکہ 1-NN وہی رہتا ہے؟ پھر الٹے لیبل کے ساتھ تجربہ کر کے غلطیاں دیکھیں۔",
            )}
          </p>
        </section>
      </main>
    </div>
  );
}
