import { useEffect, useRef, useState } from "react";
import {
  questionLanguage,
  retrieveGuidance,
  type GuidanceEntry,
} from "@learnai/progress/guidance";
import strings from "./strings.json";
import "./guidance.css";

const modules = import.meta.glob<GuidanceEntry[]>(
  "../../../../../content/chapters/*/chatbot/knowledge.json",
  { eager: true, import: "default" },
);
const knowledge = Object.values(modules).flat();
export const assessmentRoute = (hash: string) => /\/quiz(?:\/|$)/.test(hash);
type Turn = {
  query: string;
  lang: "en" | "ur";
  response: ReturnType<typeof retrieveGuidance>;
  expanded: boolean;
};
export function GuidancePanel() {
  const [hash, setHash] = useState(window.location.hash);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const input = useRef<HTMLTextAreaElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const t = (id: keyof typeof strings) => strings[id].en;
  const blocked = assessmentRoute(hash);
  const chapter = Number(
    hash.match(/chapter\/(\d+)/)?.[1] ?? hash.match(/lesson\/(\d+)/)?.[1] ?? 1,
  );
  useEffect(() => {
    const change = () => {
      setHash(window.location.hash);
      setTurns([]);
      setQuery("");
      setOpen(false);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (open && !blocked) input.current?.focus();
  }, [open, blocked]);
  useEffect(() => {
    if (transcript.current)
      transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [turns, open]);
  function ask(value: string) {
    if (!value.trim() || blocked) return;
    const lang = questionLanguage(value);
    const response = retrieveGuidance(knowledge, {
      query: value,
      chapter,
      lang,
      assessment: blocked,
      allChapters: true,
    });
    setTurns((previous) =>
      [...previous, { query: value, lang, response, expanded: false }].slice(
        -30,
      ),
    );
    setQuery("");
    input.current?.focus();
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
        aria-expanded={open}
        aria-controls="lesson-guidance"
        onClick={() => setOpen(!open)}
      >
        {t("open")}
      </button>
      {open && (
        <section
          id="lesson-guidance"
          className="guidance-panel"
          aria-labelledby="guidance-title"
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
        >
          <header>
            <h2 id="guidance-title">{t("title")}</h2>
            <button onClick={close} aria-label={t("close")}>
              ×
            </button>
          </header>
          <p className="guidance-intro">{t("intro")}</p>
          {blocked ? (
            <p role="status">{t("blocked")}</p>
          ) : (
            <>
              <div
                className="guidance-transcript"
                ref={transcript}
                role="log"
                aria-label={t("conversation")}
                aria-live="polite"
              >
                {!turns.length && <p>{t("empty")}</p>}
                {turns.map((turn, index) => (
                  <div className="guidance-turn" key={index}>
                    <p className="guidance-question">{turn.query}</p>
                    <div
                      className="guidance-response"
                      lang={turn.lang === "ur" ? "ur-Latn" : "en"}
                    >
                      {turn.response.status === "found" ? (
                        <>
                          <p>{turn.response.hint}</p>
                          {turn.expanded ? (
                            <p>{turn.response.explanation}</p>
                          ) : (
                            <button
                              onClick={() =>
                                setTurns((previous) =>
                                  previous.map((item, i) =>
                                    i === index
                                      ? { ...item, expanded: true }
                                      : item,
                                  ),
                                )
                              }
                            >
                              {strings.more[turn.lang]}
                            </button>
                          )}
                          <small>
                            {strings.source[turn.lang]}: {turn.response.source}
                          </small>
                        </>
                      ) : (
                        <p>
                          {
                            strings[
                              turn.response.status === "blocked"
                                ? "blocked"
                                : "unknown"
                            ][turn.lang]
                          }
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <details>
                <summary>{t("suggestions")}</summary>
                <div className="guidance-suggestions">
                  {knowledge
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
              <form
                className="guidance-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  ask(query);
                }}
              >
                <label htmlFor="guidance-query">{t("input")}</label>
                <div>
                  <textarea
                    id="guidance-query"
                    ref={input}
                    rows={2}
                    maxLength={400}
                    value={query}
                    placeholder={t("placeholder")}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        !event.shiftKey &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault();
                        ask(query);
                      }
                    }}
                  />
                  <button className="primary" disabled={!query.trim()}>
                    {t("send")}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      )}
    </aside>
  );
}
