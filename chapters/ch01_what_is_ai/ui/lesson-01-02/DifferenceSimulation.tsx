import { useEffect, useRef, useState } from "react";
import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import {
  compareDemoFace,
  DemoFace,
  demoFaces,
} from "../visual-learning/DemoFace";
import explanation from "../../lesson01_02_ai_versus_ordinary_software/voice/difference.json";
import englishNarration from "../../lesson01_02_ai_versus_ordinary_software/audio/difference/en.mp3?url";
import urduNarration from "../../lesson01_02_ai_versus_ordinary_software/audio/difference/ur.mp3?url";
import "./difference-simulation.css";

const savedPin = "1042";
const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const faces = [
  demoFaces[0],
  { ...demoFaces[0], eyes: 12, nose: 35, mouth: 44 },
  demoFaces[1],
];

type LockState = "ready" | "locked" | "unlocked";

function LockIndicator({ state, label }: { state: LockState; label: string }) {
  return (
    <span className="difference-lock" data-state={state}>
      <span className="difference-lock-icon" aria-hidden="true" />
      {label}
    </span>
  );
}

export function DifferenceSimulation() {
  const { language } = useInterfaceLanguage();
  const u = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [pin, setPin] = useState("");
  const [checkedPin, setCheckedPin] = useState<string>();
  const [face, setFace] = useState(0);
  const [checkedFace, setCheckedFace] = useState<number>();
  const [triedChangedPin, setTriedChangedPin] = useState(false);
  const [triedNewPhoto, setTriedNewPhoto] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const audioUrl = language === "ur" ? urduNarration : englishNarration;
  const faceLabels = [
    u("Saved photo", "محفوظ تصویر"),
    u("New photo", "نئی تصویر"),
    u("Different face", "دوسرا چہرہ"),
  ];
  const changes = [
    {
      label: u("Eyes", "آنکھیں"),
      saved: demoFaces[0].eyes,
      camera: faces[face].eyes,
    },
    {
      label: u("Nose", "ناک"),
      saved: demoFaces[0].nose,
      camera: faces[face].nose,
    },
    {
      label: u("Mouth", "منہ"),
      saved: demoFaces[0].mouth,
      camera: faces[face].mouth,
    },
  ];

  useEffect(() => {
    const player = audio.current;
    return () => player?.pause();
  }, [audioUrl]);

  const pinMatches = checkedPin === savedPin;
  const faceMatches =
    checkedFace !== undefined && compareDemoFace(faces[checkedFace]);
  const pinState =
    checkedPin === undefined ? "ready" : pinMatches ? "unlocked" : "locked";
  const faceState =
    checkedFace === undefined ? "ready" : faceMatches ? "unlocked" : "locked";
  const challengeComplete = triedChangedPin && triedNewPhoto;
  const lockLabels = {
    ready: u("Ready to test", "آزمانے کے لیے تیار"),
    locked: u("Locked", "بند"),
    unlocked: u("Unlocked", "کھل گیا"),
  };

  function updatePin(value: string) {
    setPin(value.replace(/[^0-9]/g, "").slice(0, savedPin.length));
    setCheckedPin(undefined);
  }

  function reset() {
    updatePin("");
    setFace(0);
    setCheckedFace(undefined);
    setTriedChangedPin(false);
    setTriedNewPhoto(false);
  }

  return (
    <section
      className="ai-intro-player difference-simulation"
      aria-labelledby="difference-heading"
    >
      <section className="difference-basics">
        <h2>{u("First, the simple difference", "پہلے آسان الفاظ میں فرق سمجھیں")}</h2>
        <p>{u("Ordinary software: a person writes the steps, and the computer follows them. Example: check whether the entered PIN is 1042.", "عام سافٹ ویئر: انسان ہدایات لکھتا ہے اور کمپیوٹر ان پر عمل کرتا ہے۔ مثال: دیکھو درج کیا گیا پِن 1042 ہے یا نہیں۔")}</p>
        <p>{u("AI that learns from data: a person gives examples, and a model learns patterns to make a guess about a new input. Example: learn from face pictures to recognise a face in a new photo.", "ڈیٹا سے سیکھنے والی اے آئی: انسان مثالیں دیتا ہے اور ماڈل ان سے پہچان سیکھ کر نئی چیز کے بارے میں اندازہ لگاتا ہے۔ مثال: چہروں کی تصویروں سے سیکھ کر نئی تصویر میں چہرہ پہچاننا۔")}</p>
        <p>{u("Both are software. The difference is how the decision is made: written steps, or a pattern learned from examples. AI can guess wrong.", "دونوں سافٹ ویئر ہیں۔ فرق فیصلہ کرنے کے طریقے میں ہے: لکھی ہوئی ہدایات یا مثالوں سے سیکھی ہوئی پہچان۔ اے آئی کا اندازہ غلط بھی ہو سکتا ہے۔")}</p>
      </section>
      <header className="difference-header">
        <h2 id="difference-heading">
          {u("Same phone, two ways to unlock", "ایک فون، کھولنے کے دو طریقے")}
        </h2>
        <audio
          key={audioUrl}
          ref={audio}
          aria-label={u("Play the explanation", "وضاحت سنیں")}
          controls
          preload="metadata"
          src={audioUrl}
        />
      </header>
      <p>{u("Predict, then try: enter 1042, then 1043. Does the phone open both times? Now compare the saved face and a new photo.", "پہلے اندازہ لگائیں، پھر آزمائیں: 1042 درج کریں، پھر 1043۔ کیا دونوں بار فون کھلے گا؟ اب محفوظ چہرہ اور نئی تصویر ملائیں۔")}</p>
      <p>{u("The face check below is only a simple feature-comparison illustration. In the next section, the traffic model actually learns from labelled examples.", "نیچے چہرے کی جانچ صرف نقش ملانے کی سادہ مثال ہے۔ اگلے حصے میں ٹریفک کا ماڈل واقعی نام دی ہوئی مثالوں سے سیکھتا ہے۔")}</p>

      <div className="difference-methods">
        <section
          className="difference-method difference-pin"
          aria-labelledby="difference-pin-heading"
        >
          <header>
            <h3 id="difference-pin-heading">{u("PIN check", "پِن کی جانچ")}</h3>
            <p>{explanation.ordinary[language]}</p>
          </header>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (pin.length !== savedPin.length) return;
              setCheckedPin(pin);
              if (
                [...savedPin].filter((digit, index) => digit !== pin[index])
                  .length === 1
              )
                setTriedChangedPin(true);
            }}
          >
            <div className="difference-screen" data-state={pinState}>
              <LockIndicator state={pinState} label={lockLabels[pinState]} />
              <div className="difference-pin-row">
                <span>{u("Saved PIN", "محفوظ پِن")}</span>
                <span
                  className="difference-digits"
                  dir="ltr"
                  aria-label={savedPin}
                >
                  {[...savedPin].map((digit, index) => (
                    <span key={index}>{digit}</span>
                  ))}
                </span>
              </div>
              {checkedPin !== undefined && (
                <div className="difference-pin-row">
                  <span>{u("Digit check", "ہندسوں کی جانچ")}</span>
                  <span
                    className="difference-digits"
                    dir="ltr"
                    aria-hidden="true"
                  >
                    {[...checkedPin].map((digit, index) => (
                      <span
                        key={index}
                        data-matches={digit === savedPin[index]}
                      >
                        {digit}
                        <small>{digit === savedPin[index] ? "✓" : "×"}</small>
                      </span>
                    ))}
                  </span>
                </div>
              )}
            </div>

            <div className="difference-pin-controls">
              <label className="difference-pin-entry">
                <span>{u("Your PIN", "آپ کا پِن")}</span>
                <input
                  dir="ltr"
                  value={pin}
                  inputMode="numeric"
                  maxLength={savedPin.length}
                  pattern="[0-9]{4}"
                  placeholder="····"
                  autoComplete="off"
                  onChange={(event) => updatePin(event.target.value)}
                />
              </label>
              <div
                className="difference-keypad"
                dir="ltr"
                role="group"
                aria-label={u("PIN keypad", "پِن کی پیڈ")}
              >
                {digits.map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    disabled={pin.length === savedPin.length}
                    onClick={() => updatePin(pin + digit)}
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  className="difference-key-utility"
                  disabled={!pin}
                  onClick={() => updatePin("")}
                  aria-label={u("Clear PIN", "پِن صاف کریں")}
                >
                  ×
                </button>
                <button
                  type="button"
                  disabled={pin.length === savedPin.length}
                  onClick={() => updatePin(pin + "0")}
                >
                  0
                </button>
                <button
                  type="button"
                  className="difference-key-utility"
                  disabled={!pin}
                  onClick={() => updatePin(pin.slice(0, -1))}
                  aria-label={u("Delete last digit", "آخری ہندسہ مٹائیں")}
                >
                  ⌫
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="difference-action"
              disabled={pin.length !== savedPin.length}
            >
              {u("Check PIN", "پِن جانچیں")}
            </button>
          </form>
          <p className="difference-result" role="status" data-state={pinState}>
            {checkedPin === undefined
              ? u(
                  "Enter four digits, then check the PIN.",
                  "چار ہندسے درج کریں، پھر پِن جانچیں۔",
                )
              : pinMatches
                ? u(
                    "All four digits match. The phone unlocks.",
                    "چاروں ہندسے مل گئے۔ فون کھل گیا۔",
                  )
                : u(
                    "At least one digit differs. The phone stays locked.",
                    "کم از کم ایک ہندسہ مختلف ہے۔ فون بند ہے۔",
                  )}
          </p>
        </section>

        <section
          className="difference-method difference-face"
          aria-labelledby="difference-face-heading"
        >
          <header>
            <h3 id="difference-face-heading">
              {u("AI face check", "اے آئی سے چہرے کی جانچ")}
            </h3>
            <p>{explanation.ai[language]}</p>
          </header>

          <div className="difference-screen" data-state={faceState}>
            <LockIndicator state={faceState} label={lockLabels[faceState]} />
            <div className="difference-faces">
              {[demoFaces[0], faces[face]].map((picture, index) => (
                <figure key={index === 0 ? "saved" : "camera"}>
                  <svg viewBox="0 0 64 64" aria-hidden="true">
                    <DemoFace
                      face={picture}
                      markers={checkedFace !== undefined}
                    />
                  </svg>
                  <figcaption>
                    {index === 0 ? u("Saved", "محفوظ") : u("Camera", "کیمرہ")}
                  </figcaption>
                </figure>
              ))}
            </div>
            {checkedFace !== undefined && (
              <ul
                className="difference-features"
                aria-label={u("Compared features", "ملائے گئے نقش")}
              >
                {changes.map(({ label, saved, camera }) => (
                  <li key={label}>
                    {label}{" "}
                    <strong>
                      {saved === camera
                        ? u("Same", "ایک جیسے")
                        : u("Changed", "بدلے ہوئے")}
                    </strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div
            className="difference-photo-picker"
            role="group"
            aria-label={u("Choose a camera photo", "کیمرے کی تصویر منتخب کریں")}
          >
            {faceLabels.map((label, index) => (
              <button
                key={label}
                type="button"
                aria-pressed={face === index}
                onClick={() => {
                  setFace(index);
                  setCheckedFace(undefined);
                }}
              >
                <svg viewBox="0 0 64 64" aria-hidden="true">
                  <DemoFace face={faces[index]} />
                </svg>
                <span>{label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="difference-action"
            onClick={() => {
              setCheckedFace(face);
              if (face === 1) setTriedNewPhoto(true);
            }}
          >
            {u("Check face", "چہرہ جانچیں")}
          </button>
          <p className="difference-result" role="status" data-state={faceState}>
            {checkedFace === undefined
              ? u(
                  "Pick a camera photo, then check the face.",
                  "کیمرے کی تصویر منتخب کریں، پھر چہرہ جانچیں۔",
                )
              : faceMatches
                ? u(
                    "The features are close enough. The phone unlocks.",
                    "چہرے کے نقش کافی ملتے ہیں۔ فون کھل گیا۔",
                  )
                : u(
                    "The features are too different. The phone stays locked.",
                    "چہرے کے نقش کافی مختلف ہیں۔ فون بند ہے۔",
                  )}
          </p>
        </section>
      </div>

      <section
        className="difference-challenge"
        aria-label={u("Compare the results", "نتائج کا موازنہ کریں")}
      >
        <div>
          <h3>{u("Try both changes", "دونوں تبدیلیاں آزمائیں")}</h3>
          <p>{explanation.tryIt[language]}</p>
          <ul>
            <li data-done={triedChangedPin}>
              <span aria-hidden="true">{triedChangedPin ? "✓" : "○"}</span>{" "}
              {u(
                "Check a PIN with one changed digit",
                "ایک بدلے ہوئے ہندسے والا پِن جانچیں",
              )}
            </li>
            <li data-done={triedNewPhoto}>
              <span aria-hidden="true">{triedNewPhoto ? "✓" : "○"}</span>{" "}
              {u(
                "Check the new photo of the same face",
                "اسی چہرے کی نئی تصویر جانچیں",
              )}
            </li>
          </ul>
          <p role="status">
            {challengeComplete &&
              u(
                "The PIN needed an exact match. The face model accepted a close match.",
                "پِن کے لیے ہندسوں کا بالکل ملنا ضروری تھا۔ چہرے کے ماڈل نے ملتی جلتی تصویر بھی قبول کر لی۔",
              )}
          </p>
        </div>
        <button type="button" onClick={reset}>
          {u("Reset simulation", "دوبارہ آزمائیں")}
        </button>
      </section>
    </section>
  );
}
