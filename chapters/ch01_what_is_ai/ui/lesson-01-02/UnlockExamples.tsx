import { TopicCopy } from "../../../../app/src/CourseInterface";
import { useEffect, useState } from "react";
import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import {
  compareDemoFace,
  DemoFace,
  demoFaces,
} from "../visual-learning/DemoFace";

const phases = [
  {
    ms: 3300,
    en: "The student enters the demo PIN.",
    ur: "طالب علم ڈیمو کا پِن درج کرتا ہے۔",
  },
  {
    ms: 3600,
    en: "The app checks each digit against the saved PIN.",
    ur: "ایپ ہر ہندسے کو محفوظ پِن سے ملاتی ہے۔",
  },
  {
    ms: 3300,
    en: "The numbers match exactly. The lock opens.",
    ur: "دونوں نمبر بالکل مل گئے۔ تالا کھل گیا۔",
  },
  {
    ms: 3500,
    en: "Now the camera captures a face instead of reading a number.",
    ur: "اب کیمرہ نمبر پڑھنے کے بجائے چہرے کی تصویر لیتا ہے۔",
  },
  {
    ms: 3900,
    en: "The AI looks for familiar face features, even if the picture changes a little.",
    ur: "اے آئی چہرے کی جانی پہچانی خصوصیات ڈھونڈتی ہے، چاہے تصویر تھوڑی مختلف ہو۔",
  },
  {
    ms: 3300,
    en: "The face looks close enough. The lock opens.",
    ur: "چہرہ کافی ملتا ہے۔ تالا کھل گیا۔",
  },
  {
    ms: 4000,
    en: "A different face is shown. The phone stays locked. Next, watch two traffic lights use these different methods.",
    ur: "دوسرا چہرہ دکھایا گیا۔ فون بند رہا۔ اب دیکھیں دو ٹریفک لائٹیں مختلف طریقوں سے کیسے کام کرتی ہیں۔",
  },
];
const savedPin = "1042";

export function UnlockExamples({ onComplete }: { onComplete: () => void }) {
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  const u = (en: string, urText: string) => (ur ? urText : en);
  const [step, setStep] = useState(-1);
  const [paused, setPaused] = useState(false);
  const phase = phases[step];

  useEffect(() => {
    if (!phase || paused) return;
    const timer = window.setTimeout(() => {
      if (step + 1 === phases.length) onComplete();
      else setStep((previous) => previous + 1);
    }, phase.ms);
    return () => window.clearTimeout(timer);
  }, [onComplete, paused, phase, step]);

  const faceStage = step >= 3;
  const presentedFace = demoFaces[step === 6 ? 1 : 0];
  const enteredPin = step >= 1 ? savedPin : "";
  const unlocked = faceStage
    ? step >= 5 && compareDemoFace(presentedFace)
    : step === 2 && enteredPin === savedPin;
  const result = step === 2 || step >= 5;
  return (
    <section
      className="ai-intro-cover l12-unlock"
      aria-labelledby="l12-unlock-title"
      dir={ur ? "rtl" : "ltr"}
      data-paused={paused}
      data-started={Boolean(phase)}
    >
      <div className="l12-unlock-copy">
        {!phase && (
          <p className="eyebrow">{u("Chapter 1 · 1.2", "باب ۱ · ۱.۲")}</p>
        )}
        <h2 id="l12-unlock-title">
          {u("AI and ordinary software", "اے آئی اور عام سافٹ ویئر")}
        </h2>
        {phase ? (
          <>
            <p className="l12-method">
              {faceStage
                ? u("AI-powered app", "اے آئی والی ایپ")
                : u("Simple app", "سادہ ایپ")}
            </p>
            <h3>
              {faceStage
                ? u("Compare a face", "چہرہ ملائیں")
                : u("Check an exact PIN", "بالکل وہی پِن جانچیں")}
            </h3>
            <p role="status">{phase[language]}</p>
            <button type="button" onClick={() => setPaused((value) => !value)}>
              {paused ? u("Resume", "جاری رکھیں") : u("Pause", "روکیں")}
            </button>
          </>
        ) : (
          <>
            <TopicCopy lesson="1.2" />
            <p>
              {u(
                "Watch a simple app check a PIN. Then see how an AI-powered app recognizes a face.",
                "دیکھیں سادہ ایپ پِن کیسے جانچتی ہے۔ پھر دیکھیں اے آئی والی ایپ چہرہ کیسے پہچانتی ہے۔",
              )}
            </p>
            <button
              type="button"
              className="primary ai-start"
              onClick={() => setStep(0)}
            >
              {u("Start the lesson", "سبق شروع کریں")}{" "}
              <span aria-hidden="true">▶</span>
            </button>
          </>
        )}
      </div>
      <div className="ai-cover-floor l12-unlock-stage" aria-hidden={!phase}>
        <div
          className="l12-phone"
          data-result={result ? (unlocked ? "right" : "wrong") : undefined}
        >
          <svg className="l12-lock-icon" viewBox="0 0 48 54" aria-hidden="true">
            <path
              d={
                unlocked
                  ? "M13 24V16a11 11 0 0 1 22 0"
                  : "M13 24V16a11 11 0 0 1 22 0v8"
              }
            />
            <rect x="7" y="23" width="34" height="25" rx="5" />
            <path d="M24 33v6" />
          </svg>
          {faceStage ? (
            <div className="l12-face-pair">
              <figure>
                <svg viewBox="0 0 64 64">
                  <DemoFace face={demoFaces[0]} markers={step >= 4} />
                </svg>
                <figcaption>{u("Saved face", "محفوظ چہرہ")}</figcaption>
              </figure>
              <figure
                key={step === 6 ? "visitor" : "saved"}
                className="l12-camera-face"
              >
                <svg viewBox="0 0 64 64">
                  <DemoFace face={presentedFace} markers={step >= 4} />
                </svg>
                <figcaption>{u("Camera picture", "کیمرے کی تصویر")}</figcaption>
              </figure>
            </div>
          ) : (
            <div className="l12-pin-pair">
              <div>
                <span>{u("Entered PIN", "درج کیا ہوا پِن")}</span>
                <strong
                  dir="ltr"
                  className={step === 0 ? "l12-typing-pin" : undefined}
                >
                  {step < 0 ? "— — — —" : savedPin}
                </strong>
              </div>
              <div>
                <span>{u("Saved PIN", "محفوظ پِن")}</span>
                <strong dir="ltr">{savedPin}</strong>
              </div>
            </div>
          )}
          {result && (
            <strong className="l12-unlock-result">
              <span aria-hidden="true">{unlocked ? "✓ " : "× "}</span>
              {unlocked
                ? u("Unlocked", "فون کھل گیا")
                : u("Face did not match", "چہرہ نہیں ملا")}
            </strong>
          )}
        </div>
      </div>
    </section>
  );
}
