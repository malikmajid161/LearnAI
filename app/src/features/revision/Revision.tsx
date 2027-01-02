// Revision flashcards built from the authored guide entries (FR-PRG-007/008/009). Owner: Majid; storage shape is for Khuzaima's Progress to adopt.
import { useMemo, useState } from "react";
import { cardsFromGuidance, dueCards, reviewCard, type Deck } from "@learnai/progress/flashcards";
import { CourseBack } from "../../CourseBack";
import { CourseHeader } from "../../CourseInterface";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { isTeacherPreview } from "../access/teacher-preview";
import { readAccessSession } from "../access/preview-access";
import knowledge from "../../../../chapters/ch01_what_is_ai/chatbot/knowledge.json";
import chapterTwoKnowledge from "../../../../chapters/ch02_data_the_fuel_of_ai/chatbot/knowledge.json";
import "./revision.css";

const allCards = cardsFromGuidance([...knowledge, ...chapterTwoKnowledge]);

function storeKey() {
  const session = readAccessSession();
  return "learnai.revision.v1." + JSON.stringify(session ? [session.classId, session.role, session.id] : ["preview"]);
}
function load(): { deck: Deck; saved: string[] } {
  try {
    const value = JSON.parse(localStorage.getItem(storeKey()) ?? "null");
    return { deck: value?.deck ?? {}, saved: Array.isArray(value?.saved) ? value.saved : [] };
  } catch {
    return { deck: {}, saved: [] };
  }
}

export function Revision() {
  const { language: lang } = useInterfaceLanguage();
  const ur = lang === "ur";
  const t = (en: string, urdu: string) => (ur ? urdu : en);
  const [state, setState] = useState(load);
  const [revealed, setRevealed] = useState(false);
  const [now] = useState(() => Date.now());
  const preview = isTeacherPreview();
  const saved = useMemo(() => new Set(state.saved), [state.saved]);
  const queue = useMemo(() => dueCards(allCards, state.deck, now, saved), [state.deck, saved, now]);
  const card = queue[0];
  function persist(next: { deck: Deck; saved: string[] }) {
    setState(next);
    if (preview) return;
    try {
      localStorage.setItem(storeKey(), JSON.stringify(next));
    } catch {
      // Storage can be unavailable; the session still works.
    }
  }
  function answer(remembered: boolean) {
    if (!card) return;
    persist({ ...state, deck: reviewCard(state.deck, card.id, remembered, Date.now()) });
    setRevealed(false);
  }
  function toggleSave() {
    if (!card) return;
    persist({ ...state, saved: saved.has(card.id) ? state.saved.filter((id) => id !== card.id) : [...state.saved, card.id] });
  }
  return (
    <div className="app-shell course-shell" dir={ur ? "rtl" : "ltr"} lang={lang}>
      <CourseHeader />
      <main className="course-main revision">
        <CourseBack href="#/home" />
        <header>
          <h1>{t("Revision cards", "دہرانے کے کارڈ")}</h1>
          <p>{t("Try to answer before you reveal the explanation. Only your answer moves a card, looking at it does not.", "وضاحت دیکھنے سے پہلے خود جواب دینے کی کوشش کریں۔ کارڈ صرف آپ کے جواب سے آگے بڑھتا ہے، دیکھنے سے نہیں۔")}</p>
        </header>
        {card ? (
          <section className="revision-card" aria-live="polite">
            <p className="revision-count">{queue.length} {t("cards due", "کارڈ باقی")}</p>
            <h2>{card.front[lang]}</h2>
            {revealed ? (
              <>
                <p className="revision-answer">{card.back[lang]}</p>
                <div className="revision-actions">
                  <button type="button" className="primary" onClick={() => answer(true)}>{t("I remembered", "مجھے یاد تھا")}</button>
                  <button type="button" onClick={() => answer(false)}>{t("Not yet", "ابھی نہیں")}</button>
                </div>
              </>
            ) : (
              <div className="revision-actions">
                <button type="button" className="primary" onClick={() => setRevealed(true)}>{t("Show explanation", "وضاحت دکھائیں")}</button>
              </div>
            )}
            <button type="button" className="revision-save" aria-pressed={saved.has(card.id)} onClick={toggleSave}>
              {saved.has(card.id) ? t("Saved for later", "بعد کے لیے محفوظ") : t("Save for later", "بعد کے لیے محفوظ کریں")}
            </button>
          </section>
        ) : (
          <section className="revision-card">
            <h2>{t("Nothing due right now", "ابھی کوئی کارڈ باقی نہیں")}</h2>
            <p>{t("Come back later: cards you remembered return after a few days.", "بعد میں آئیں: جو کارڈ آپ کو یاد تھے وہ کچھ دنوں بعد واپس آئیں گے۔")}</p>
          </section>
        )}
        {preview && <p className="revision-note">{t("Teacher preview: nothing is saved.", "استاد کی جھلک: کچھ محفوظ نہیں ہوتا۔")}</p>}
      </main>
    </div>
  );
}
