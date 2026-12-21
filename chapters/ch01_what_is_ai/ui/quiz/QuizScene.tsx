type Language = "en" | "ur";

const scenes = {
  card: {
    en: "School ID scanner",
    ur: "اسکول کارڈ اسکینر",
    art: "M3 5h18v14H3z M6 9h4v5H6z M13 9h5m-5 4h5m-5 3h3",
  },
  phone: {
    en: "Phone unlock",
    ur: "فون کا تالا",
    art: "M7 2h10v20H7z M10 9h4v5h-4z M11 9V7h2v2m-3 10h4",
  },
  apps: {
    en: "Everyday AI",
    ur: "روزمرہ اے آئی",
    art: "M4 3h6v6H4z m10 0h6v6h-6z M4 15h6v6H4z m10 0h6v6h-6z",
  },
  traffic: {
    en: "Traffic lights",
    ur: "ٹریفک لائٹیں",
    art: "M8 2h8v16H8z M12 18v4 M11 6h2m-2 4h2m-2 4h2",
  },
} as const;

export function QuizScene({
  questionId,
  lang,
}: {
  questionId: string;
  lang: Language;
}) {
  const number = Number(questionId.split(".").at(-1));
  const scene =
    number <= 2
      ? scenes.card
      : [3, 5, 6, 11].includes(number)
        ? scenes.phone
        : number >= 12 && number <= 18
          ? scenes.traffic
          : scenes.apps;

  return (
    <div className="quiz-scene">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d={scene.art}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{scene[lang]}</span>
    </div>
  );
}
