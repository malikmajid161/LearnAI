import { useInterfaceLanguage } from "../../InterfaceLanguage";
export function DataGuide({ expanded = false }: { expanded?: boolean }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const lessons = [
    [
      t("1. Decide what to recognise", "۱۔ طے کریں کیا پہچاننا ہے"),
      t(
        "A dataset is a collection of examples. A label is the correct category: for example, a picture of a leaf labelled Healthy. Use images, text, sound clips or CSV rows.",
        "ڈیٹا سیٹ مثالوں کا مجموعہ ہے۔ لیبل درست زمرہ ہے، جیسے پتے کی تصویر کا لیبل صحت مند۔ تصاویر، متن، آوازیں یا CSV کی قطاریں استعمال کریں۔",
      ),
    ],
    [
      t("2. Collect useful examples", "۲۔ مفید مثالیں جمع کریں"),
      t(
        "Start with 20–30 genuinely different examples per category when possible. This app needs at least 5 per category to make three separate parts. More examples help only when they are relevant, varied and correctly labelled; there is no magic number that guarantees accuracy.",
        "ممکن ہو تو ہر زمرے کی ۲۰–۳۰ واقعی مختلف مثالوں سے شروع کریں۔ تین الگ حصے بنانے کے لیے ایپ کو ہر زمرے میں کم از کم ۵ مثالیں چاہییں۔ زیادہ ڈیٹا تب مفید ہے جب متعلقہ، مختلف اور درست لیبل والا ہو۔ کوئی ایک تعداد درستگی کی ضمانت نہیں۔",
      ),
    ],
    [
      t("3. Check quality before quantity", "۳۔ تعداد سے پہلے معیار دیکھیں"),
      t(
        "Use similar amounts in each category. Check wrong labels, missing cells and duplicates. For pictures vary lighting and backgrounds; for sounds vary recordings; for text use different wording. Copies of one example are not independent new evidence. Use objects or made-up information rather than personal details.",
        "ہر زمرے میں تقریباً برابر مثالیں رکھیں۔ غلط لیبل، خالی خانے اور نقلیں دیکھیں۔ تصاویر میں روشنی اور پس منظر، آواز میں ریکارڈنگ، اور متن میں الفاظ بدلیں۔ ایک مثال کی نقل نئی آزاد مثال نہیں۔ ذاتی تفصیلات کے بجائے اشیا یا فرضی معلومات استعمال کریں۔",
      ),
    ],
    [
      t("4. Keep three separate parts", "۴۔ تین الگ حصے رکھیں"),
      t(
        "Training examples teach the model. Validation examples help compare settings. Test examples measure performance on held-out data. The builder aims for 70% / 15% / 15%, rounded within every category. Keep related copies in one part and never use the answer column as an input.",
        "ٹریننگ کی مثالیں ماڈل کو سکھاتی ہیں۔ ویلیڈیشن سے ترتیبات کا موازنہ ہوتا ہے۔ ٹیسٹ کا محفوظ حصہ کارکردگی جانچتا ہے۔ بلڈر ہر زمرے میں تقریباً ۷۰٪ / ۱۵٪ / ۱۵٪ تقسیم کرتا ہے۔ متعلقہ نقلیں ایک ہی حصے میں رکھیں اور جواب والی کالم کو ان پٹ نہ بنائیں۔",
      ),
    ],
    [
      t("5. Train and read the result", "۵۔ ٹرین کریں اور نتیجہ پڑھیں"),
      t(
        "Choose a model and press Train model. It learns from your training partition; the displayed accuracy and confusion table are computed from predictions. A weak result is useful feedback, not a reason to invent a better score. Logistic regression is available for large CSV files; slower models have smaller limits.",
        "ماڈل منتخب کرکے ماڈل ٹرین کریں دبائیں۔ وہ آپ کے ٹریننگ حصے سے سیکھتا ہے؛ درستگی اور جدول اصل پیش گوئیوں سے نکلتے ہیں۔ کمزور نتیجہ بھی مفید ہے۔ بڑی CSV کے لیے لاجسٹک ریگریشن دستیاب ہے؛ سست ماڈل کی حد کم ہے۔",
      ),
    ],
    [
      t("6. Predict something new", "۶۔ نئی مثال کی پیش گوئی کریں"),
      t(
        "After training, try a new picture, sentence, sound or row of measurements. The model estimates its category. A model score is not a guarantee. If it struggles, improve the data, split again and train a new version. Sound training recognises sound patterns; it does not transcribe speech.",
        "ٹریننگ کے بعد نئی تصویر، جملہ، آواز یا پیمائش کی قطار آزمائیں۔ ماڈل زمرے کا اندازہ لگاتا ہے۔ ماڈل کا اسکور ضمانت نہیں۔ مشکل ہو تو ڈیٹا بہتر کریں، دوبارہ تقسیم اور ٹرین کریں۔ آواز کی ٹریننگ صوتی نمونے پہچانتی ہے، تقریر لکھتی نہیں۔",
      ),
    ],
  ];
  return (
    <details className="dataset-guide" open={expanded || undefined}>
      <summary>
        {t(
          "Learn: from a dataset to a prediction",
          "سیکھیں: ڈیٹا سیٹ سے پیش گوئی تک",
        )}
      </summary>
      <div className="dataset-guide-grid">
        {lessons.map(([title, text]) => (
          <article key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <details className="dataset-preparation-help">
        <summary>
          {t(
            "How the model uses each data type",
            "ماڈل ہر قسم کا ڈیٹا کیسے استعمال کرتا ہے",
          )}
        </summary>
        <ul>
          <li>
            {t(
              "Pictures are cropped and resized. Keep the object near the centre and vary the background.",
              "تصاویر کاٹ کر چھوٹی کی جاتی ہیں۔ چیز درمیان میں رکھیں اور پس منظر بدلیں۔",
            )}
          </li>
          <li>
            {t(
              "CSV uses only your selected input columns. Numeric ranges and category encodings are learned from the training partition, never the final test.",
              "CSV میں صرف منتخب ان پٹ کالم استعمال ہوتے ہیں۔ نمبروں کی حد اور زمرے کی ترتیب صرف ٹریننگ حصے سے سیکھی جاتی ہے، آخری ٹیسٹ سے نہیں۔",
            )}
          </li>
          <li>
            {t(
              "Text uses up to 256 common words from the training examples. New or unfamiliar wording may be difficult.",
              "متن میں ٹریننگ کی مثالوں کے ۲۵۶ تک عام الفاظ استعمال ہوتے ہیں۔ نئے یا نامانوس الفاظ مشکل ہو سکتے ہیں۔",
            )}
          </li>
          <li>
            {t(
              "Sounds are stored as compact mono WAV clips. Learning uses loudness and frequency patterns, not a speech-to-text service.",
              "آوازیں چھوٹی مونو WAV فائلوں میں محفوظ ہوتی ہیں۔ سیکھنے میں آواز کی شدت اور فریکوئنسی کے نمونے استعمال ہوتے ہیں، تقریر لکھنے کی سروس نہیں۔",
            )}
          </li>
        </ul>
      </details>
      <a href="#/dataset-builder">
        {t("Try it in Dataset Builder", "ڈیٹا سیٹ بلڈر میں خود آزمائیں")} →
      </a>
    </details>
  );
}
