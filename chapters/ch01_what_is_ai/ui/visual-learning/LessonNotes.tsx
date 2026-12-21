// Lesson notes implementation. Owner: Majid.
import { text } from "../../../../app/src/runtime";
/** Lesson Notes at this module boundary. */
export function LessonNotes({ lang }: { lang: "en" | "ur" }) {
  const t = (key: string) => text(key, lang);
  return (
    <div className="revision-notes">
      <p>{t("notes.intro")}</p>
      <div className="notes-grid">
        {["human", "robo", "digits", "words", "books", "sums"].map((topic) => (
          <section key={topic}>
            <h3>{t(`notes.${topic}.title`)}</h3>
            <p>{t(`notes.${topic}.body`)}</p>
            <div className="notes-example">{t(`notes.${topic}.example`)}</div>
          </section>
        ))}
      </div>
      <p className="notes-reminder">{t("notes.remember")}</p>
    </div>
  );
}
