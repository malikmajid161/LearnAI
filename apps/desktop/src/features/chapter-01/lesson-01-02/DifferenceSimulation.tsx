import { useEffect, useRef, useState } from "react";
import { useInterfaceLanguage } from "../../../InterfaceLanguage";
import {
  compareDemoFace,
  DemoFace,
  demoFaces,
} from "../visual-learning/DemoFace";
import explanation from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_02_ai_versus_ordinary_software/voice/difference.json";
import englishNarration from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_02_ai_versus_ordinary_software/audio/difference/en.mp3?url";
import urduNarration from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_02_ai_versus_ordinary_software/audio/difference/ur.mp3?url";
import "./difference-simulation.css";

const savedPin = "1042";
const faces = [
  demoFaces[0],
  { ...demoFaces[0], eyes: 12, nose: 35, mouth: 44 },
  demoFaces[1],
];

export function DifferenceSimulation() {
  const { language } = useInterfaceLanguage();
  const u = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [pin, setPin] = useState(savedPin);
  const [checkedPin, setCheckedPin] = useState<string>();
  const [face, setFace] = useState(0);
  const [checkedFace, setCheckedFace] = useState<number>();
  const audio = useRef<HTMLAudioElement>(null);
  const audioUrl = language === "ur" ? urduNarration : englishNarration;
  const faceLabels = [
    u("Saved picture", "محفوظ تصویر"),
    u("New picture of the same face", "اسی چہرے کی نئی تصویر"),
    u("A different face", "دوسرا چہرہ"),
  ];

  useEffect(() => {
    const player = audio.current;
    return () => player?.pause();
  }, [audioUrl]);

  const pinMatches = checkedPin === savedPin;
  const faceMatches =
    checkedFace !== undefined && compareDemoFace(faces[checkedFace]);

  return (
    <section
      className="ai-intro-player difference-simulation"
      aria-labelledby="difference-heading"
    >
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
      <div className="difference-methods">
        <section>
          <h3>
            {u("Ordinary software · PIN check", "عام سافٹ ویئر · پِن کی جانچ")}
          </h3>
          <p>{explanation.ordinary[language]}</p>
          <p>
            {u("Saved PIN", "محفوظ پِن")} <strong dir="ltr">{savedPin}</strong>
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setCheckedPin(pin);
            }}
          >
            <label>
              {u("Enter a four-digit PIN", "چار ہندسوں کا پِن درج کریں")}
              <input
                dir="ltr"
                value={pin}
                inputMode="numeric"
                maxLength={4}
                pattern="[0-9]{4}"
                required
                onChange={(event) => {
                  setPin(event.target.value.replace(/[^0-9]/g, ""));
                  setCheckedPin(undefined);
                }}
              />
            </label>
            <button type="submit">{u("Check PIN", "پِن جانچیں")}</button>
          </form>
          <p
            className="difference-result"
            role="status"
            data-matches={pinMatches}
          >
            {checkedPin === undefined
              ? u(
                  "Enter a PIN to test the rule.",
                  "اصول آزمانے کے لیے پِن درج کریں۔",
                )
              : pinMatches
                ? u(
                    "Unlocked. All four digits match.",
                    "فون کھل گیا۔ چاروں ہندسے مل گئے۔",
                  )
                : u(
                    "Locked. At least one digit is different.",
                    "فون بند ہے۔ کم از کم ایک ہندسہ مختلف ہے۔",
                  )}
          </p>
        </section>
        <section>
          <h3>{u("AI · Face check", "اے آئی · چہرے کی جانچ")}</h3>
          <p>{explanation.ai[language]}</p>
          <div className="difference-faces" aria-hidden="true">
            {[demoFaces[0], faces[face]].map((picture, index) => (
              <figure key={index === 0 ? "saved" : "camera"}>
                <svg viewBox="0 0 64 64">
                  <DemoFace face={picture} markers />
                </svg>
                <figcaption>
                  {index === 0 ? u("Saved", "محفوظ") : u("Camera", "کیمرہ")}
                </figcaption>
              </figure>
            ))}
          </div>
          <label>
            {u("Choose a picture", "ایک تصویر منتخب کریں")}
            <select
              value={face}
              onChange={(event) => {
                setFace(Number(event.target.value));
                setCheckedFace(undefined);
              }}
            >
              {faceLabels.map((label, index) => (
                <option key={label} value={index}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => setCheckedFace(face)}>
            {u("Check face", "چہرہ جانچیں")}
          </button>
          <p
            className="difference-result"
            role="status"
            data-matches={faceMatches}
          >
            {checkedFace === undefined
              ? u(
                  "Choose a picture to test the model.",
                  "ماڈل آزمانے کے لیے ایک تصویر منتخب کریں۔",
                )
              : faceMatches
                ? u(
                    "Unlocked. The features are close enough.",
                    "فون کھل گیا۔ چہرے کے نقش کافی ملتے ہیں۔",
                  )
                : u(
                    "Locked. The features are too different.",
                    "فون بند ہے۔ چہرے کے نقش کافی مختلف ہیں۔",
                  )}
          </p>
        </section>
      </div>
      <p className="difference-challenge">{explanation.tryIt[language]}</p>
    </section>
  );
}
