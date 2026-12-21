// Chapter navigation implementation. Owner: Majid.
import { lessonTwoPracticeHash, pageHash, type Page } from "../../navigation";
import dictionary from "../../../../../content/chapters/ch01_what_is_ai/quiz/strings.json";
import "./chapter-navigation.css";
/** Chapter Navigation at this module boundary. */
export function ChapterNavigation({
  active,
  navigate,
  lang = "en",
  lesson = "1.1",
  showCrumbs = true,
}: {
  active: Page;
  navigate?: (page: Page) => void;
  lang?: "en" | "ur";
  lesson?: "1.1" | "1.2";
  showCrumbs?: boolean;
}) {
  const text = (id: string) =>
    (dictionary.strings as Record<string, { en: string; ur: string }>)[
      "quiz.nav." + id
    ][lang];
  const lessonTwoLinks = {
    lesson: pageHash("lesson-two"),
    activity: pageHash("lesson-two-activity"),
    quiz: lessonTwoPracticeHash,
  };
  const link = (page: Page, label: string, href = pageHash(page)) => (
    <a
      key={page}
      href={href}
      aria-current={active === page ? "page" : undefined}
      onClick={
        navigate && href === pageHash(page)
          ? (event) => {
              event.preventDefault();
              if (active !== page) navigate(page);
            }
          : undefined
      }
    >
      {label}
    </a>
  );
  return (
    <div className="chapter-navigation">
      {showCrumbs && (
        <nav className="chapter-crumbs" aria-label={text("location")}>
          {link("home", text("home"))}
          <span aria-hidden="true">/</span>
          {link("chapter", text("chapter"))}
          {active !== "chapter" && (
            <>
              <span aria-hidden="true">/</span>
              <span>{text(active)}</span>
            </>
          )}
        </nav>
      )}
      <nav className="chapter-module-tabs" aria-label={text("modules")}>
        {(["lesson", "activity", "quiz"] as const).map((page) =>
          link(
            page,
            text(page),
            lesson === "1.2" ? lessonTwoLinks[page] : undefined,
          ),
        )}
      </nav>
    </div>
  );
}
