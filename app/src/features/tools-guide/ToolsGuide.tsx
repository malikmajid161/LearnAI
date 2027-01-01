// AI Applications and Tools Guide page. Content and scoring live in @learnai/tools-guide. Owner: Majid.
import { useState } from "react";
import { scenarios, scoreScenarios, toolFamilies } from "@learnai/tools-guide";
import { CourseBack } from "../../CourseBack";
import { CourseHeader } from "../../CourseInterface";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import "../guided-learning/model-lab.css";
import "./tools-guide.css";
import datasetScreen from "./screens/dataset.jpg";
import trainingScreen from "./screens/training.jpg";
import { LearnWithLlms } from "./LearnWithLlms";
import { GithubGuide, OutsideToolChecklist } from "./GithubGuide";

export function ToolsGuide() {
  const { language: lang } = useInterfaceLanguage();
  const ur = lang === "ur";
  const t = (en: string, urdu: string) => (ur ? urdu : en);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const score = scoreScenarios(answers);
  const complete = scenarios.every((s) => answers[s.id]);
  return (
    <div className="app-shell course-shell" dir={ur ? "rtl" : "ltr"} lang={lang}>
      <CourseHeader />
      <main className="course-main model-lab tools-guide">
        <CourseBack href="#/home" />
        <header className="tools-guide-heading">
          <h1>{t("AI tools and practice", "اے آئی ٹولز اور مشق")}</h1>
          <p>{t("Follow a workflow, practise with a model, or learn how to check an AI answer.", "کوئی طریقہ آزمائیں، ماڈل کی مشق کریں یا اے آئی کے جواب کو جانچیں۔")}</p>
        </header>
        <section className="tools-guide-workflow" aria-labelledby="tools-workflow-title">
          <h2 id="tools-workflow-title">{t("Build and test a model in LearnAI", "LearnAI میں ماڈل بنائیں اور جانچیں")}</h2>
          <div className="tools-guide-workflow-grid">
            <article>
              <h3>{t("Prepare examples", "مثالیں تیار کریں")}</h3>
              <img src={datasetScreen} alt={t("LearnAI Dataset Builder with photo cards and a dataset drop area", "LearnAI ڈیٹا سیٹ بلڈر میں تصویری کارڈ اور ڈیٹا باکس")} loading="lazy" />
              <ol>
                <li>{t("Open Import files or use drag & drop.", "فائلیں لائیں یا ڈریگ اینڈ ڈراپ کھولیں۔")}</li>
                <li>{t("Enter a category such as Leaves. Click or drag a matching photo into the dataset.", "پتے جیسا زمرہ درج کریں۔ اس سے ملتی تصویر منتخب کریں یا ڈیٹا سیٹ میں گھسیٹیں۔")}</li>
                <li>{t("Repeat for a second category. Use at least five different examples per category.", "دوسرے زمرے کے لیے یہی کریں۔ ہر زمرے کی کم از کم پانچ مختلف مثالیں لیں۔")}</li>
              </ol>
              <a href="#/dataset-builder">{t("Open Dataset Builder", "ڈیٹا سیٹ بلڈر کھولیں")}</a>
            </article>
            <article>
              <h3>{t("Train and check the result", "ٹرین کریں اور نتیجہ دیکھیں")}</h3>
              <img src={trainingScreen} alt={t("LearnAI Training Lab dataset and algorithm controls", "LearnAI ٹریننگ لیب میں ڈیٹا سیٹ اور الگورتھم کے اختیارات")} loading="lazy" />
              <ol>
                <li>{t("Choose Train this dataset, then select Predict a category in Training Lab.", "یہ ڈیٹا سیٹ ٹرین کریں دبائیں، پھر ٹریننگ لیب میں زمرہ بتائیں چنیں۔")}</li>
                <li>{t("Select a model and train. Look at test accuracy and which categories it confused.", "ماڈل چن کر ٹرین کریں۔ ٹیسٹ کی درستگی اور غلط زمروں کو دیکھیں۔")}</li>
                <li>{t("Try a fresh photo. If it fails, improve the examples and run the test again.", "نئی تصویر آزمائیں۔ غلطی آئے تو مثالیں بہتر کریں اور دوبارہ جانچیں۔")}</li>
              </ol>
              <a href="#/image-training">{t("Open Training Lab", "ٹریننگ لیب کھولیں")}</a>
            </article>
          </div>
        </section>
        <LearnWithLlms lang={lang} />
        <OutsideToolChecklist lang={lang} />
        <GithubGuide lang={lang} />
        <h2>{t("Compare AI tool types", "اے آئی ٹولز کی اقسام دیکھیں")}</h2>
        <div className="tools-guide-list">
          {toolFamilies.map((family) => (
            <details key={family.id}>
              <summary>
                <strong>{family.name[lang]}</strong>
                <span>{family.summary[lang]}</span>
              </summary>
              <p>{t("Examples", "مثالیں")}: <bdi>{family.examples}</bdi></p>
              <h3>{t("How it works", "یہ کیسے کام کرتا ہے")}</h3>
              <ol>{family.steps.map((step) => <li key={step.en}>{step[lang]}</li>)}</ol>
              <h3>{t("Where it fails", "یہ کہاں غلطی کرتا ہے")}</h3>
              <p>{family.failure[lang]}</p>
              <h3>{t("How to check it", "اسے کیسے جانچیں")}</h3>
              <p>{family.check[lang]}</p>
              <a href={`#/lesson/${family.lesson}`}>{t("Related lesson", "متعلقہ سبق")} <bdi>{family.lesson}</bdi></a>
            </details>
          ))}
        </div>
        <h2>{t("Choose the right tool", "صحیح ٹول چنیں")}</h2>
        <form onSubmit={(event) => { event.preventDefault(); if (complete) setChecked(true); }}>
          <div className="model-lab-results">
            {scenarios.map((scenario) => (
              <article key={scenario.id}>
                <label className="tools-guide-question">
                  <span>{scenario.problem[lang]}</span>
                  <select disabled={checked} value={answers[scenario.id] ?? ""} onChange={(event) => setAnswers((value) => ({ ...value, [scenario.id]: event.target.value }))}>
                    <option value="">{t("Choose a tool", "ٹول چنیں")}</option>
                    {toolFamilies.map((family) => <option key={family.id} value={family.id}>{family.name[lang]}</option>)}
                  </select>
                </label>
                {checked && (
                  <p>
                    <strong>{answers[scenario.id] === scenario.answer
                      ? t("Correct.", "درست۔")
                      : `${t("Better choice", "بہتر انتخاب")}: ${toolFamilies.find((f) => f.id === scenario.answer)!.name[lang]}.`}</strong>{" "}
                    {scenario.why[lang]}
                  </p>
                )}
              </article>
            ))}
          </div>
          <div className="model-lab-actions">
            {checked ? (<>
              <strong role="status">{t("Your result", "آپ کا نتیجہ")}: <bdi>{score.correct} / {score.total}</bdi></strong>
              <button type="button" onClick={() => { setAnswers({}); setChecked(false); }}>{t("Try again", "دوبارہ کوشش کریں")}</button>
            </>) : (
              <button type="submit" className="primary" disabled={!complete}>{t("Check my answers", "میرے جواب جانچیں")}</button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
