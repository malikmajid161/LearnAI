// Guidance panel implementation. Owner: Majid.
import { CastArt } from "@learnai/stage/classroom";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { useEffect, useRef, useState } from "react";
import { retrieveGuidance } from "@learnai/progress/guidance";
import knowledge from "../../../../chapters/ch01_what_is_ai/chatbot/knowledge.json";
import strings from "./strings.json";
import chapterTwoKnowledge from "../../../../chapters/ch02_data_the_fuel_of_ai/chatbot/knowledge.json";
const allKnowledge = [...knowledge, ...chapterTwoKnowledge];
import teacherKnowledge from "./teacher-knowledge.json";
import "./guidance.css";

export const assessmentRoute = (hash: string) => /^#\/chapter\/[1-9]\d*\/quiz(?:\/|$)/.test(hash);
type Reply = ReturnType<typeof retrieveGuidance>;
type Turn = {
  question: string;
  lang: "en" | "ur";
  reply: Reply;
  expanded: boolean;
};
/** Question Language at this module boundary. */
function questionLanguage(value: string): "en" | "ur" {
  return /\b(kya|kia|kaise|kesay|kyun|hai|hain|samjhao|samajh|mujhe|batao|seekhta|seekhte|ka|ki|ke)\b/i.test(
    value,
  ) || /[\u0600-\u06ff]/.test(value)
    ? "ur"
    : "en";
}
/** Guidance Panel at this module boundary. */
export function GuidancePanel({ teacher = false }: { teacher?: boolean } = {}) {
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  const [hash, setHash] = useState(window.location.hash),
    [open, setOpen] = useState(false),
    [assessmentActive, setAssessmentActive] = useState(false),
    [query, setQuery] = useState(""),
    [turns, setTurns] = useState<Turn[]>([]);
  const input = useRef<HTMLInputElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    conversation = useRef<HTMLDivElement>(null);
  const labels: Partial<Record<keyof typeof strings, string>> = {
    title: "اس سبق کے بارے میں پوچھیں",
    intro: "سبق کو وضاحت یا مثال کے ساتھ سمجھیں۔",
    send: "بھیجیں",
    empty: "سوال لکھیں یا نیچے سے چنیں۔",
    chapter: "باب",
    unknown:
      "اس سوال کے متعلق نوٹ نہیں ملا۔ تجویز کردہ سوال چنیں یا استاد سے پوچھیں۔",
    open: "روبو سے مدد لیں",
    close: "مدد بند کریں",
    input: "آپ کا سوال",
    more: "مثال سے سمجھائیں",
    source: "سبق کا حوالہ",
    suggestions: "تجویز کردہ سوالات",
    blocked: "جانچ کے دوران مدد بند ہے۔ مدد کے لیے سبق پر واپس جائیں۔",
  };
  const t = (id: keyof typeof strings) =>
    teacher && id === "intro" ? (ur ? "کلاس اور طلبہ کے بارے میں سوال کریں۔" : "Ask about your classes and students.")
    : teacher && id === "unknown" ? (ur ? "نیچے سے کوئی سوال چنیں۔" : "Try one of the suggested teacher questions.")
    : teacher && id === "source" ? (ur ? "استاد کی رہنمائی" : "Teacher guide")
    : ur ? (labels[id] ?? strings[id].en) : strings[id].en;
  const blocked = !teacher && assessmentRoute(hash) && assessmentActive;
  const entries = teacher ? teacherKnowledge : allKnowledge;
  const title = teacher ? (ur ? "استاد کی رہنمائی" : "Teacher help") : (ur ? "روبو سے پوچھیں" : "Ask Robo");
  const chapter = teacher ? 0 : Number(
    hash.match(/chapter\/(\d+)/)?.[1] ?? hash.match(/lesson\/(\d+)/)?.[1] ?? 1,
  );
  useEffect(() => {
    const change = () => {
      setHash(window.location.hash);
      setOpen(false);
      setTurns([]);
      setQuery("");
    };
    const assessment = (event: Event) => {
      setAssessmentActive(Boolean((event as CustomEvent<boolean>).detail));
      setOpen(false);
      setTurns([]);
    };
    window.addEventListener("hashchange", change);
    window.addEventListener("learnai:assessment-status", assessment);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("learnai:assessment-status", assessment);
    };
  }, []);
  useEffect(() => {
    if (open && !blocked) input.current?.focus();
  }, [open, blocked]);
  useEffect(() => {
    const panel = conversation.current;
    if (!panel || !turns.length) return;
    const replies = panel.querySelectorAll<HTMLElement>(".guidance-response");
    const reply = replies.item(replies.length - 1);
    if (!reply) return;
    const top =
      panel.scrollTop +
      reply.getBoundingClientRect().top -
      panel.getBoundingClientRect().top -
      8;
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (typeof panel.scrollTo === "function") {
      panel.scrollTo({
        top: Math.max(0, top),
        behavior: reduced ? "auto" : "smooth",
      });
    } else panel.scrollTop = Math.max(0, top);
  }, [turns]);
  function ask(value: string) {
    const question = value.trim().slice(0, 400);
    if (!question || blocked) return;
    const lang = questionLanguage(question);
    const reply = retrieveGuidance(entries, {
      query: question.replace(/\bwaht\b/gi, "what"),
      chapter,
      lang,
      assessment: blocked,
    });
    setTurns((previous) => [
      ...previous.slice(-19),
      { question, lang, reply, expanded: false },
    ]);
    setQuery("");
    const suggestions = conversation.current?.querySelector<HTMLDetailsElement>(
      ".guidance-suggested",
    );
    if (suggestions) suggestions.open = false;
    input.current?.focus({ preventScroll: true });
  }
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <aside className="guidance-widget" aria-label={t("open")}>
      <button
        ref={trigger}
        className="guidance-trigger"
        aria-label={title}
        title={title}
        aria-expanded={open}
        aria-controls="lesson-guidance"
        onClick={() => setOpen(!open)}
      >
        <span className="robo-guide-icon" aria-hidden="true">
          <CastArt character="robot" portrait />
        </span>
        <span className="guidance-label-hidden">{t("open")}</span>
      </button>
      {open && (
        <section
          id="lesson-guidance"
          className="guidance-panel"
          aria-labelledby="guidance-title"
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
        >
          <header>
            <div>
              <span className="guidance-kicker">
                {teacher ? "LearnAI" : ur ? "سیکھنے کی رہنمائی" : "Learning guide"}
              </span>
              <h2 id="guidance-title">{title}</h2>
            </div>
            <button onClick={close} aria-label={t("close")}>
              ×
            </button>
          </header>
          <p className="guidance-intro">
            {ur
              ? "انگریزی، اردو یا رومن اردو میں پوچھیں۔ وضاحت یا مثال سے سبق سمجھیں۔"
              : "Ask in English or Roman Urdu. Explore the lesson with an explanation or an example."}
          </p>
          {blocked ? (
            <p className="guidance-blocked" role="status">
              {t("blocked")}
            </p>
          ) : (
            <>
              <div
                className="guidance-conversation"
                ref={conversation}
                role="log"
                aria-label={ur ? "روبو سے گفتگو" : "Conversation with Robo"}
                aria-live="polite"
              >
                {turns.length === 0 ? (
                  <div className="guidance-empty">
                    <span className="robo-guide-icon" aria-hidden="true">
                      <CastArt character="robot" portrait />
                    </span>
                    <h3>
                      {ur
                        ? "آپ کیا سمجھنا چاہتے ہیں؟"
                        : "What would you like to understand?"}
                    </h3>
                    <p>{t("empty")}</p>
                  </div>
                ) : (
                  turns.map((turn, index) => (
                    <div className="guidance-turn" key={index}>
                      <p className="guidance-user-message">{turn.question}</p>
                      <div
                        className="guidance-response"
                        lang={turn.lang === "ur" ? "ur-Latn" : "en"}
                      >
                        {turn.reply.status === "found" ? (
                          <>
                            <p>{turn.reply.hint}</p>
                            {turn.expanded ? (
                              <p>{turn.reply.explanation}</p>
                            ) : (
                              <button
                                onClick={() =>
                                  setTurns(
                                    turns.map((value, i) =>
                                      i === index
                                        ? { ...value, expanded: true }
                                        : value,
                                    ),
                                  )
                                }
                              >
                                {t("more")}
                              </button>
                            )}
                            <small>
                              {t("source")} · {turn.reply.source}
                            </small>
                          </>
                        ) : (
                          <p>
                            {
                              strings[
                                turn.reply.status === "blocked"
                                  ? "blocked"
                                  : "unknown"
                              ][turn.lang]
                            }
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
                <details className="guidance-suggested">
                  <summary>{t("suggestions")}</summary>
                  <div className="guidance-suggestions">
                    {entries
                      .filter((entry) => entry.chapter === chapter)
                      .map((entry) => (
                        <button
                          key={entry.id}
                          onClick={() => ask(entry.question.en)}
                        >
                          {entry.question.en}
                        </button>
                      ))}
                  </div>
                </details>
              </div>
              <form
                className="guidance-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  ask(query);
                }}
              >
                <label htmlFor="guidance-query">{t("input")}</label>
                <div>
                  <input
                    id="guidance-query"
                    ref={input}
                    maxLength={400}
                    value={query}
                    autoComplete="off"
                    placeholder={
                      ur
                        ? "سبق کے بارے میں سوال پوچھیں…"
                        : "Ask about your lesson…"
                    }
                    onChange={(event) => setQuery(event.target.value)}
                  />
                  <button
                    type="submit"
                    className="primary"
                    disabled={!query.trim()}
                  >
                    {ur ? "بھیجیں" : "Send"} <span aria-hidden="true">↑</span>
                  </button>
                </div>
                <small>
                  {ur ? "بھیجنے کے لیے Enter دبائیں" : "Enter to send"}
                </small>
              </form>
            </>
          )}
        </section>
      )}
    </aside>
  );
}
