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
