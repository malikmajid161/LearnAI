import { useInterfaceLanguage } from "../../InterfaceLanguage";

const mediaRoot = `${import.meta.env.BASE_URL}tutorial/`;

/** App orientation; lessons continue to use the live learning engine. */
export function ProjectTour() {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const steps = [
    {
      title: t("Explore a lesson", "سبق دیکھیں"),
      description: t(
        "Open an available chapter. Watch the learning scene, then try its activity. Change an example and see what happens.",
        "دستیاب باب کھولیں۔ سبق کا منظر دیکھیں، پھر سرگرمی آزمائیں۔ مثال بدل کر نتیجے میں فرق دیکھیں۔",
      ),
      href: "#/home",
      action: t("Open course", "کورس کھولیں"),
    },
    {
      title: t("Build your examples", "اپنی مثالیں بنائیں"),
      description: t(
        "Choose pictures, CSV rows, text or sounds in Dataset Builder. Add correct categories, check the data, then make separate training, validation and test parts.",
        "ڈیٹا سیٹ بلڈر میں تصاویر، CSV کی قطاریں، متن یا آواز منتخب کریں۔ درست زمرے دیں، ڈیٹا جانچیں اور ٹریننگ، ویلیڈیشن اور ٹیسٹ کے الگ حصے بنائیں۔",
      ),
      href: "#/dataset-builder",
      action: t("Open Dataset Builder", "ڈیٹا سیٹ بلڈر کھولیں"),
    },
    {
      title: t("Train and predict", "ٹرین کریں اور پیش گوئی آزمائیں"),
      description: t(
        "Choose your dataset and a model. Press Train model, inspect the measured results and mistakes, then predict a new example. Improve your data and try again.",
        "اپنا ڈیٹا سیٹ اور ماڈل منتخب کریں۔ ماڈل ٹرین کریں، اصل نتائج اور غلطیاں دیکھیں، پھر نئی مثال کی پیش گوئی آزمائیں۔ ڈیٹا بہتر کرکے دوبارہ تجربہ کریں۔",
      ),
      href: "#/image-training",
      action: t("Open Train & predict", "ٹریننگ اور پیش گوئی کھولیں"),
    },
  ];
  return (
    <section className="project-tour" aria-labelledby="project-tour-title">
      <h2 id="project-tour-title">
        {t("Welcome to LearnAI", "LearnAI میں خوش آمدید")}
      </h2>
      <p>
        {t(
          "LearnAI helps Class 9–10 students explore artificial intelligence in English and Urdu, without writing code. Learn an idea, try it yourself and use real results to explain what you found.",
          "LearnAI نویں اور دسویں جماعت کے طلبہ کو بغیر کوڈ لکھے انگریزی اور اردو میں مصنوعی ذہانت سمجھنے میں مدد دیتا ہے۔ خیال سمجھیں، خود آزمائیں اور اصل نتائج سے اپنی دریافت بیان کریں۔",
        )}
      </p>
      <figure className="project-tour-film">
        <video
          controls
          playsInline
          preload="none"
          poster={`${mediaRoot}learnai-overview-poster.jpg`}
          aria-label={t(
            "LearnAI project and app walkthrough",
            "LearnAI منصوبے اور ایپ استعمال کرنے کا تعارف",
          )}
        >
          <source src={`${mediaRoot}learnai-overview.mp4`} type="video/mp4" />
          <track
            kind="captions"
            src={`${mediaRoot}learnai-overview.en.vtt`}
            srcLang="en"
            label="English"
          />
          {t(
            "Your video player is unavailable. Use the download below or follow the steps on this page.",
            "ویڈیو پلیئر دستیاب نہیں۔ نیچے سے ویڈیو ڈاؤن لوڈ کریں یا اسی صفحے کے مراحل دیکھیں۔",
          )}
        </video>
        <figcaption>
          {t(
            "75-second overview · English captions · Background music; use the player to mute.",
            "۷۵ سیکنڈ کا تعارف · انگریزی کیپشن · پس منظر کی موسیقی؛ پلیئر سے آواز بند کر سکتے ہیں۔",
          )}{" "}
          <a
            href={`${mediaRoot}learnai-overview.mp4`}
            download="LearnAI-overview.mp4"
          >
            {t("Download video", "ویڈیو ڈاؤن لوڈ کریں")}
          </a>
        </figcaption>
      </figure>
      <h3>{t("Your first three steps", "آپ کے پہلے تین مراحل")}</h3>
      <ol className="project-tour-steps">
        {steps.map((step) => (
          <li key={step.href}>
            <h4>{step.title}</h4>
            <p>{step.description}</p>
            <a href={step.href}>{step.action} →</a>
          </li>
        ))}
      </ol>
      <details className="project-tour-classroom">
        <summary>
          {t(
            "Using LearnAI with your class",
            "اپنی کلاس کے ساتھ LearnAI استعمال کریں",
          )}
        </summary>
        <p>
          {t(
            "Teacher: choose Teacher, create your Teacher ID and password, then start the school server. Create a class and share its class code. Accept students' join requests on your dashboard. Keep your login private and the laptop awake.",
            "استاد: استاد منتخب کرکے اپنا استاد آئی ڈی اور پاس ورڈ بنائیں، پھر اسکول سرور شروع کریں۔ کلاس بناکر اس کا کلاس کوڈ دیں۔ ڈیش بورڈ پر طلبہ کی درخواستیں قبول کریں۔ اپنا لاگ اِن نجی رکھیں اور لیپ ٹاپ جاگتا رکھیں۔",
          )}
        </p>
        <p>
          {t(
            "Student: open LearnAI on the same Wi-Fi and select your teacher's name. Join with their class code, your Student ID and password, then wait for acceptance. The class opens after your teacher accepts. Practice checks help you learn; chapter assessments record scores and control chapter progress.",
            "طالب علم: اسی وائی فائی پر LearnAI کھول کر اپنے استاد کا نام چنیں۔ ان کے کلاس کوڈ، اپنے اسٹوڈنٹ آئی ڈی اور پاس ورڈ سے درخواست بھیجیں اور منظوری کا انتظار کریں۔ استاد قبول کریں تو کلاس کھلے گی۔ مشقی سوال سیکھنے کے لیے ہیں؛ باب کی جانچ کے نمبر اور کامیابی سے آگے کی پیش رفت طے ہوتی ہے۔",
          )}
        </p>
      </details>
    </section>
  );
}
