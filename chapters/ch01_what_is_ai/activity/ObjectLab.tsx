import { useState } from "react";
import { predict } from "@learnai/widgets-sim/recognizer";
import { useInterfaceLanguage } from "../../../app/src/InterfaceLanguage";
import { text } from "../../../app/src/runtime";
import { teachingPictures, testPictures } from "./practice";

export function ObjectLab() {
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  const t = (en: string, translation: string) => ur ? translation : en;
  const name = (label: string) => text(label === "unknown" ? "lab.unknown" : "lab.known." + label, language);
  const [queryIndex, setQueryIndex] = useState(0);
  const [selected, setSelected] = useState(() => teachingPictures.map((example) => example.id));
  const [revealed, setRevealed] = useState(false);
  const query = testPictures[queryIndex];
  const examples = teachingPictures.filter((example) => selected.includes(example.id));
  const result = revealed ? predict(examples, query.features) : null;
  const nearest = examples.find((example) => example.id === result?.nearestId);

  return (
    <section className="object-lab" aria-labelledby="object-lab-title">
      <header>
        <h2 id="object-lab-title">{t("Object recognition lab", "اشیا کی شناخت کی لیب")}</h2>
        <p>{t("Guess the label, run the classifier, then remove one example and explain what changes.", "لیبل کا اندازہ لگائیں، ماڈل چلائیں، پھر ایک مثال ہٹا کر تبدیلی کی وضاحت کریں۔")}</p>
      </header>
      <div className="object-lab-grid">
        <div>
          <label htmlFor="object-lab-query">{t("Test object", "آزمائشی شے")}</label>
          <select id="object-lab-query" value={queryIndex} onChange={(event) => setQueryIndex(Number(event.target.value))}>
            {testPictures.map((picture, index) => <option key={picture.id} value={index}>{text(picture.title, language)}</option>)}
          </select>
          <fieldset>
            <legend>{t("Labelled examples", "لیبل والی مثالیں")}</legend>
            {teachingPictures.map((example) => (
              <label key={example.id}>
                <input type="checkbox" checked={selected.includes(example.id)} onChange={(event) => {
                  const checked = event.target.checked;
                  setSelected((current) => checked ? [...current, example.id] : current.filter((id) => id !== example.id));
                }} />
                <span>{text(example.title, language)} <small>· {name(example.label)}</small></span>
              </label>
            ))}
          </fieldset>
          {!revealed && <button type="button" className="primary" onClick={() => setRevealed(true)}>{t("Run prediction", "پیش گوئی چلائیں")}</button>}
        </div>
        <div className="object-lab-result" role="status" aria-live="polite">
          <h3>{t("Model result", "ماڈل کا نتیجہ")}</h3>
          {result ? <>
            <strong className="object-lab-prediction">{name(result.label)}</strong>
            <dl>
              <dt>{t("Nearest example", "قریب ترین مثال")}</dt>
              <dd>{nearest ? text(nearest.title, language) : "—"}</dd>
              <dt>{t("Distance", "فاصلہ")}</dt>
              <dd>{result.distance?.toFixed(3) ?? "—"}</dd>
            </dl>
            <p>{!nearest ? t("Add a labelled example so the model has something to compare.", "موازنے کے لیے ایک لیبل والی مثال شامل کریں۔") : result.label === "unknown" ? t("The closest example is beyond the model’s distance limit of 0.26.", "قریب ترین مثال کا فاصلہ ماڈل کی حد 0.26 سے زیادہ ہے۔") : t("The closest example is within the distance limit. The model uses its label.", "قریب ترین مثال مقررہ فاصلے میں ہے۔ ماڈل اسی کا لیبل استعمال کرتا ہے۔")}</p>
          </> : <p>{t("Make a guess before revealing the model’s prediction.", "ماڈل کی پیش گوئی دیکھنے سے پہلے اندازہ لگائیں۔")}</p>}
          <p>{t("Distance is measured across two features: shape and connector. Smaller means a closer match.", "فاصلہ دو خصوصیات سے ناپا جاتا ہے: شکل اور کنیکٹر۔ کم فاصلہ زیادہ مماثلت ظاہر کرتا ہے۔")}</p>
        </div>
      </div>
    </section>
  );
}
