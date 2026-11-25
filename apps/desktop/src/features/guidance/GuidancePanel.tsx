import { useEffect, useRef, useState } from "react";
import { retrieveGuidance } from "@learnai/progress/guidance";
import knowledge from "../../../../../content/chapters/ch01_what_is_ai/chatbot/knowledge.json";
import strings from "./strings.json";
import "./guidance.css";

export const assessmentRoute = (hash: string) => /\/quiz(?:\/|$)/.test(hash);
export function GuidancePanel() {
  const [hash, setHash] = useState(window.location.hash);
  const [open, setOpen] = useState(false);
  const [assessmentActive, setAssessmentActive] = useState(false);
  const [lang, setLang] = useState<"en" | "ur">("en");
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<ReturnType<
    typeof retrieveGuidance
  > | null>(null);
  const [expanded, setExpanded] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const t = (id: keyof typeof strings) => strings[id][lang];
  const blocked = assessmentRoute(hash) || assessmentActive;
  const chapter = Number(
    hash.match(/chapter\/(\d+)/)?.[1] ?? hash.match(/lesson\/(\d+)/)?.[1] ?? 1,
  );
  useEffect(() => {
    const change = () => {
      setHash(window.location.hash);
      setResponse(null);
      setQuery("");
      setExpanded(false);
      setOpen(false);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (open && !blocked) input.current?.focus();
  }, [open, blocked]);
  useEffect(() => {
    const change = (event: Event) => {
      setAssessmentActive(Boolean((event as CustomEvent<boolean>).detail));
      setOpen(false);
    };
    window.addEventListener("learnai:assessment-status", change);
    return () =>
      window.removeEventListener("learnai:assessment-status", change);
  }, []);
  function ask(value: string) {
    setQuery(value);
    setExpanded(false);
    setResponse(
      retrieveGuidance(knowledge, {
        query: value,
        chapter,
        lang,
        assessment: blocked,
      }),
    );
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
        aria-label="Ask Robo"
        title="Ask Robo"
        aria-expanded={open}
        aria-controls="lesson-guidance"
        onClick={() => setOpen(!open)}
      >
        <span className="robo-guide-icon" aria-hidden="true">
          <span className="robo-guide-face">
            <i />
            <i />
          </span>
          <span className="robo-guide-mouth" />
        </span>
        <span className="guidance-label-hidden">{t("open")}</span>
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
          <div
            className="language-switch"
            role="group"
            aria-label={t("english") + " / " + t("roman")}
          >
            {(["en", "ur"] as const).map((value) => (
              <button
                key={value}
                aria-pressed={value === lang}
                onClick={() => {
                  setLang(value);
                  setResponse(null);
                  setExpanded(false);
                }}
              >
                {t(value === "en" ? "english" : "roman")}
              </button>
            ))}
          </div>
          <p className="guidance-intro">{t("intro")}</p>
          {blocked ? (
            <p role="status">{t("blocked")}</p>
          ) : (
            <>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  ask(query);
                }}
              >
                <label htmlFor="guidance-query">{t("input")}</label>
                <input
                  id="guidance-query"
                  ref={input}
                  maxLength={400}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setResponse(null);
                    setExpanded(false);
                  }}
                />
                <button className="primary" disabled={!query.trim()}>
                  {t("send")}
                </button>
              </form>
              <div
                className="guidance-response"
                role="status"
                lang={lang === "ur" ? "ur-Latn" : "en"}
              >
                {!response ? (
                  <p>{t("empty")}</p>
                ) : response.status === "found" ? (
                  <>
                    <p>{response.hint}</p>
                    {!expanded ? (
                      <button onClick={() => setExpanded(true)}>
                        {t("more")}
                      </button>
                    ) : (
                      <p>{response.explanation}</p>
                    )}
                    <small>
                      {t("source")}: {response.source}
                    </small>
                  </>
                ) : (
                  <p>
                    {t(response.status === "blocked" ? "blocked" : "unknown")}
                  </p>
                )}
              </div>
              <details>
                <summary>{t("suggestions")}</summary>
                <div className="guidance-suggestions">
                  {knowledge
                    .filter((entry) => entry.chapter === chapter)
                    .map((entry) => (
                      <button
                        key={entry.id}
                        onClick={() => ask(entry.question[lang])}
                      >
                        {entry.question[lang]}
                      </button>
                    ))}
                </div>
              </details>
            </>
          )}
        </section>
      )}
    </aside>
  );
}
