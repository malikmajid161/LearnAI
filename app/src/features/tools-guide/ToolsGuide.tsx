// AI Applications and Tools Guide page. Content and scoring live in @learnai/tools-guide. Owner: Majid.
import { useState } from "react";
import { scenarios, scoreScenarios, toolFamilies } from "@learnai/tools-guide";
import { CourseBack } from "../../CourseBack";
import { CourseHeader } from "../../CourseInterface";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import "../guided-learning/model-lab.css";
import "./tools-guide.css";
import { LearnWithLlms } from "./LearnWithLlms";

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
        <h1>{t("AI applications and tools", "اے آئی کے استعمال اور ٹولز")}</h1>
        <p>{t(
          "Open a tool family to see how it works inside, where it fails and how to check it. Then choose the right tool for six real problems.",
          "کسی ٹول کو کھولیں اور دیکھیں کہ وہ اندر سے کیسے کام کرتا ہے، کہاں غلطی کرتا ہے اور اسے کیسے جانچیں۔ پھر چھ اصلی مسائل کے لیے صحیح ٹول چنیں۔",
        )}</p>
        <LearnWithLlms lang={lang} />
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
