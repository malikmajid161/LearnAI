import { useState } from "react";
import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import { cameraPixels, predictCamera, trainingImages } from "./visual-learning/traffic";
import "./simple-traffic.css";

/** A single decision, using the same trained classifier as the moving junction. */
export function SimpleTrafficSimulation() {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  const [busy, setBusy] = useState(false);
  const [prediction, setPrediction] = useState<"same" | "longer">();
  const [revealed, setRevealed] = useState(false);
  const positions = busy ? [33, 26, 19, 12, 5] : [33];
  const result = predictCamera(cameraPixels(positions));
  const seconds = result.label === "busy" ? 20 : 12;
  const timeFor = (cars: number[]) => predictCamera(cameraPixels(cars)).label === "busy" ? 20 : 12;
  const expectedPrediction = timeFor([33, 26, 19, 12, 5]) > timeFor([33]) ? "longer" : "same";
  const carRow = (count: number) => <span className="simple-traffic-cars" aria-hidden="true">{Array.from({ length: count }, (_, i) => <span key={i}>🚙</span>)}</span>;

  return <section className="simple-traffic" aria-labelledby="simple-traffic-title">
    <header>
      <p>{t("One road. One decision.", "ایک سڑک۔ ایک فیصلہ۔")}</p>
      <h2 id="simple-traffic-title">{t("How long should the light stay green?", "سبز بتی کتنی دیر جلنی چاہیے؟")}</h2>
      <p>{t("We pause just before the light turns green. Both systems see the same road. Compare how they choose the green time.", "سبز بتی جلنے سے پہلے رک کر دیکھیں۔ دونوں نظاموں کے سامنے ایک ہی سڑک ہے۔ دیکھیں وہ سبز بتی کا وقت کیسے چنتے ہیں۔")}</p>
    </header>

    <section>
      <h3>{t("1. See what the AI learned from", "۱۔ دیکھیں اے آئی نے کن مثالوں سے سیکھا")}</h3>
      <p>{t("A person labelled these example pictures. The model learns what quiet and busy pictures look like.", "انسان نے ان تصویروں کو نام دیے۔ ماڈل ان سے کم اور زیادہ ٹریفک کی پہچان سیکھتا ہے۔")}</p>
      <div className="simple-traffic-examples">{trainingImages.map((example, i) => <div key={i}>
        {carRow(example.positions.length)}
        <span>{example.positions.length} {t("cars", "گاڑیاں")} · {example.label === "quiet" ? t("Quiet", "کم ٹریفک") : t("Busy", "زیادہ ٹریفک")}</span>
      </div>)}</div>
    </section>

    <section>
      <h3>{t("2. Change the road", "۲۔ سڑک کی ٹریفک بدلیں")}</h3>
      <div className="simple-traffic-actions">{[false, true].map(value => <button key={String(value)} type="button" aria-pressed={busy === value} onClick={() => { setBusy(value); setRevealed(false); setPrediction(undefined); }}>
        {value ? t("5 cars", "۵ گاڑیاں") : t("1 car", "۱ گاڑی")}
      </button>)}</div>
      <div className="simple-traffic-road" role="img" aria-label={`${positions.length} ${t("cars waiting at the light", "گاڑیاں بتی پر انتظار میں")}`}>
        {carRow(positions.length)}<span aria-hidden="true">🚦</span>
      </div>
      <p>{t("Predict first: compared with 1 car, will the AI system give 5 cars more green time?", "پہلے اندازہ لگائیں: کیا اے آئی والا نظام ایک گاڑی کے مقابلے میں پانچ گاڑیوں کو زیادہ سبز وقت دے گا؟")}</p>
      <div className="simple-traffic-actions">{(["same", "longer"] as const).map(value => <button key={value} type="button" aria-pressed={prediction === value} onClick={() => { setPrediction(value); setRevealed(false); }}>
        {value === "same" ? t("Same time", "اتنا ہی وقت") : t("More time", "زیادہ وقت")}
      </button>)}<button type="button" disabled={!prediction} onClick={() => setRevealed(true)}>{t("Show the decision", "فیصلہ دکھائیں")}</button></div>
    </section>

    {revealed && <section aria-live="polite">
      <h3>{t("3. Follow each decision", "۳۔ دونوں فیصلوں کی وجہ دیکھیں")}</h3>
      <p>{prediction === expectedPrediction ? t("Your prediction matches the calculated comparison.", "آپ کا اندازہ حساب سے نکلے موازنے سے ملتا ہے۔") : t("Your prediction differs. Switch between both roads and compare the calculated times below.", "آپ کا اندازہ مختلف ہے۔ دونوں حالتیں بدل کر نیچے حساب سے نکلے اوقات کا موازنہ کریں۔")}</p>
      <div className="simple-traffic-comparison">
        <article><h4>{t("Ordinary software", "عام سافٹ ویئر")}</h4>
          <p>{t("Written rule: always give 12 seconds.", "لکھا ہوا اصول: ہمیشہ ۱۲ سیکنڈ دیں۔")}</p>
          <strong>{t("Green for 12 seconds", "۱۲ سیکنڈ سبز بتی")}</strong>
          <p>{t("1 car or 5 cars: this timer uses the same time.", "ایک گاڑی ہو یا پانچ: یہ ٹائمر ایک ہی وقت دیتا ہے۔")}</p>
        </article>
        <article><h4>{t("Software using AI", "اے آئی استعمال کرنے والا سافٹ ویئر")}</h4>
          <p>{t("Road picture → learned model → guess", "سڑک کی تصویر ← سیکھا ہوا ماڈل ← اندازہ")}</p>
          <p>{t("Model's guess:", "ماڈل کا اندازہ:")} <b>{result.label === "busy" ? t("Busy", "زیادہ ٹریفک") : t("Quiet", "کم ٹریفک")}</b></p>
          <strong>{language === "ur" ? `${seconds} سیکنڈ سبز بتی` : `Green for ${seconds} seconds`}</strong>
          <p>{t("A written controller rule uses the guess: quiet → 12 seconds; busy → 20 seconds.", "کنٹرولر کا لکھا ہوا اصول اندازہ استعمال کرتا ہے: کم ٹریفک ← ۱۲ سیکنڈ؛ زیادہ ٹریفک ← ۲۰ سیکنڈ۔")}</p>
        </article>
      </div>
      <p>{t("Now switch between 1 and 5 cars and show the decision again.", "اب ایک اور پانچ گاڑیوں کے درمیان تبدیلی کریں اور فیصلہ دوبارہ دیکھیں۔")}</p>
    </section>}
    <p>{t("The key difference is learning from examples. Ordinary software can also react to traffic using written rules. A changing answer alone does not make a system AI. This small picture model can make mistakes.", "اصل فرق مثالوں سے سیکھنا ہے۔ عام سافٹ ویئر بھی لکھے ہوئے اصولوں سے ٹریفک کے مطابق بدل سکتا ہے۔ صرف جواب بدلنے سے کوئی نظام اے آئی نہیں بن جاتا۔ یہ چھوٹا تصویری ماڈل غلطی بھی کر سکتا ہے۔")}</p>
  </section>;
}
