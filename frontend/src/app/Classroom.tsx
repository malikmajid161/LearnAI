import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../ui/button";
import { useLesson } from "./store";
import type { Runtime } from "./runtime";
import teacher from "../../../content/reference/classroom/teacher-portrait.jpg";

type Stage = "explain" | "watch" | "lab";
export function Classroom({
  runtime,
  onStageChange,
}: {
  runtime: Runtime | null;
  onStageChange?: () => void;
}) {
  const { i18n } = useTranslation();
  const ur = i18n.language === "ur";
  const state = useLesson();
  const [stage, setStage] = useState<Stage>("explain");
  const [guess, setGuess] = useState("");
  const [voice, setVoice] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");
  const [baseline, setBaseline] = useState<{
    mistakes: number;
    updates: number;
  } | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [fullscreen, setFullscreen] = useState(false);
  const text = (en: string, local: string) => (ur ? local : en);
  const explanation = text(
    "Imagine we are sorting mangoes into two baskets: Good and Bad. First, put each mango on the board: more yellow goes further right; bigger goes higher. The colored ring shows the answer we taught it. The model uses two weights and a starting number called bias to give a new mango a score. A score of zero or more means Good; below zero means Bad. The line is the border where that score is exactly zero. At first the border is in the wrong place. For each mango, the model checks its guess against the taught answer. If it is wrong, it changes the weights, so the border moves. The line is calculated again from those new weights; nobody draws a correct answer into the script. Now watch, then change one example yourself.",
    "بچو، بورڈ کی طرف دیکھو۔ ہر آم ایک مثال ہے۔ اس کی جگہ رنگ اور سائز دکھاتی ہے، اور اس کا لیبل استاد کا دیا ہوا جواب ہے۔ ماڈل پہلے اندازہ لگاتا ہے، پھر لیبل سے موازنہ کرتا ہے۔ غلط اندازے پر وزن بدلتے ہیں۔ اب حساب کے ساتھ لکیر کو بدلتے دیکھو۔ پھر تم خود ایک مثال بدل کر ماڈل کو آزماؤ گے۔",
  );
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);
  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  useEffect(() => {
    if (!runtime) return;
    const onUpdate = (m: { mistakes: number }) =>
      setHistory((h) => [...h.slice(-119), m.mistakes]);
    const onReset = () => setHistory([]);
    runtime.bus.on("weights_updated", onUpdate);
    runtime.bus.on("dataset_changed", onReset);
    return () => {
      runtime.bus.off("weights_updated", onUpdate);
      runtime.bus.off("dataset_changed", onReset);
    };
  }, [runtime]);
  const stopVoice = () => {
    window.speechSynthesis?.cancel();
    setVoice(false);
  };
  const speak = () => {
    stopVoice();
    if (!("speechSynthesis" in window)) {
      setVoiceNote(
        text(
          "Narration is unavailable here. Read the explanation below.",
          "یہاں آواز دستیاب نہیں۔ نیچے وضاحت پڑھو۔",
        ),
      );
      return;
    }
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find(
      (v) => v.localService && v.lang.startsWith(ur ? "ur" : "en"),
    );
    if (!match) {
      setVoiceNote(
        text(
          "No local English voice is installed. The full explanation is shown below.",
          "مقامی اردو آواز انسٹال نہیں۔ مکمل وضاحت نیچے موجود ہے۔",
        ),
      );
      return;
    }
    const speech = new SpeechSynthesisUtterance(explanation);
    speech.voice = match;
    speech.rate = 0.85;
    speech.onend = () => setVoice(false);
    speech.onerror = () => setVoice(false);
    setVoiceNote("");
    setVoice(true);
    window.speechSynthesis.speak(speech);
  };
  const startWatch = () => {
    if (!runtime) return;
    stopVoice();
    setStage("watch");
    setHistory([]);
    setBaseline(null);
    onStageChange?.();
    void runtime.start();
  };
  const enterLab = () => {
    if (!runtime || !state.graphReady) return;
    stopVoice();
    runtime.director.whatIf();
    setStage("lab");
    onStageChange?.();
    setBaseline({
      mistakes: state.model?.mistakes ?? 0,
      updates: state.updates,
    });
  };
  return (
    <section
      className="classroom-guide"
      aria-label={text("Guided classroom", "رہنمائی والی کلاس")}
    >
      <div className="classroom-heading">
        <div>
          <span className="eyebrow">
            {text(
              "CLASSROOM → LIVE BOARD → YOUR LAB",
              "کلاس ← براہ راست بورڈ ← تمہاری لیب",
            )}
          </span>
          <h2>
            {text(
              "Understand it. Watch it happen. Try it yourself.",
              "سمجھو۔ ہوتے دیکھو۔ خود آزماؤ۔",
            )}
          </h2>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            if (document.fullscreenElement) void document.exitFullscreen();
            else
              void document
                .querySelector<HTMLElement>(".scene-panel")
                ?.requestFullscreen?.()
                .catch(() =>
                  setVoiceNote(
                    text(
                      "Full screen is unavailable in this preview.",
                      "اس منظر میں پوری سکرین دستیاب نہیں۔",
                    ),
                  ),
                );
          }}
        >
          {fullscreen
            ? text("Exit full screen", "پوری سکرین بند")
            : text("Projector view", "پروجیکٹر منظر")}
        </Button>
      </div>
      <div
        className="classroom-stages"
        role="group"
        aria-label={text("Lesson stages", "سبق کے مراحل")}
      >
        <Button
          variant={stage === "explain" ? "default" : "secondary"}
          onClick={() => {
            stopVoice();
            runtime?.director.pause();
            setStage("explain");
          }}
        >
          01 · {text("Teacher explains", "استاد کی وضاحت")}
        </Button>
        <Button
          variant={stage === "watch" ? "default" : "secondary"}
          disabled={!runtime || state.director.status === "running"}
          onClick={startWatch}
          data-testid="classroom-watch"
        >
          02 · {text("Watch the experiment", "تجربہ دیکھو")}
        </Button>
        <Button
          variant={stage === "lab" ? "default" : "secondary"}
          disabled={!runtime || !state.graphReady}
          onClick={enterLab}
          data-testid="classroom-lab"
        >
          03 · {text("Your laboratory", "تمہاری تجربہ گاہ")}
        </Button>
      </div>
      <div className="classroom-discussion">
        <img
          className="classroom-avatar"
          src={teacher}
          alt={
            stage === "lab"
              ? text("Student in the AI lab", "اے آئی لیب کا طالب علم")
              : text("Teacher in the AI lab", "اے آئی لیب کی استاد")
          }
        />
        <div>
          <strong>
            {stage === "lab"
              ? text("Student's investigation", "طالب علم کی تحقیق")
              : text(
                  "Teacher · everyone, look at the board",
                  "استاد · سب بورڈ کی طرف دیکھو",
                )}
          </strong>
          <p>
            {stage === "explain"
              ? explanation
              : stage === "watch"
                ? text(
                    "Follow the highlighted example. The model predicts, checks the label, and updates its weights. A correct prediction may leave the line unchanged. Use Pause whenever the class needs more time.",
                    "نمایاں مثال دیکھو۔ ماڈل اندازہ لگاتا ہے، لیبل دیکھتا ہے اور وزن بدلتا ہے۔ درست اندازے پر لکیر وہیں رہ سکتی ہے۔ سمجھنے کے لیے وقفہ لے سکتے ہو۔",
                  )
                : text(
                    "First record what the model does. Change one label or one weight in the controls below. Predict again, teach or retrain, and compare the result. These are the same model functions the teacher used.",
                    "پہلے ماڈل کا نتیجہ نوٹ کرو۔ نیچے ایک لیبل یا وزن بدلو۔ پھر اندازہ لگواؤ، سکھاؤ اور نتیجہ موازنہ کرو۔ یہ وہی ماڈل ہے جو استاد نے استعمال کیا۔",
                  )}
          </p>
          {stage === "explain" && (
            <div className="classroom-actions">
              <Button variant="secondary" onClick={voice ? stopVoice : speak}>
                {voice
                  ? text("Stop explanation", "آواز بند کرو")
                  : text("Listen to explanation", "وضاحت سنو")}
              </Button>
              <span>
                {text(
                  "Uses an installed local voice when available.",
                  "دستیاب ہونے پر مقامی آواز استعمال ہوگی۔",
                )}
              </span>
            </div>
          )}
          {voiceNote && <p role="status">{voiceNote}</p>}
        </div>
      </div>
      {stage === "explain" && (
        <div className="classroom-question">
          <label htmlFor="class-guess">
            {text(
              "Before we begin: will changing a label change what the model learns? Write your prediction.",
              "شروع کرنے سے پہلے: لیبل بدلنے سے ماڈل کی سیکھ بدلے گی؟ اپنا اندازہ لکھو۔",
            )}
          </label>
          <input
            id="class-guess"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder={text("I think… because…", "میرا خیال ہے… کیونکہ…")}
          />
        </div>
      )}
      {stage !== "explain" && (
        <div className="classroom-observations">
          <div>
            <strong>
              {text("Live learning record", "سیکھنے کا براہ راست ریکارڈ")}
            </strong>
            <p>
              {text(
                "Mistakes after each real training step",
                "ہر اصل تربیتی قدم کے بعد غلطیاں",
              )}
            </p>
            <svg
              viewBox="0 0 600 90"
              role="img"
              aria-label={text(
                "Training mistake history",
                "تربیت کی غلطیوں کا گراف",
              )}
              className="mistake-history"
            >
              <path d="M0 6V80H600" fill="none" stroke="#829c9a" />
              <polyline
                fill="none"
                stroke="#b9f07e"
                strokeWidth="3"
                points={history
                  .map(
                    (v, i) =>
                      `${(i * 600) / Math.max(history.length - 1, 1)},${80 - v * 7}`,
                  )
                  .join(" ")}
              />
            </svg>
          </div>
          <div aria-live="polite">
            <strong>
              {stage === "lab"
                ? text("Compare your experiment", "اپنے تجربے کا موازنہ")
                : text("Observe the cause and effect", "وجہ اور اثر دیکھو")}
            </strong>
            <p>
              {baseline
                ? text(
                    `Before: ${baseline.mistakes} mistakes. Now: ${state.model?.mistakes ?? 0}. Your additional training steps: ${state.updates - baseline.updates}.`,
                    `پہلے غلطیاں: ${baseline.mistakes}۔ اب: ${state.model?.mistakes ?? 0}۔ مزید تربیتی قدم: ${state.updates - baseline.updates}۔`,
                  )
                : text(
                    "Watch the board below. The line and mistake count come directly from the model.",
                    "نیچے بورڈ دیکھو۔ لکیر اور غلطیوں کی تعداد اصل ماڈل سے آتی ہیں۔",
                  )}
            </p>
            {guess && (
              <p>
                {text("Your prediction: ", "تمہارا اندازہ: ")}
                {guess}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
