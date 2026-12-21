import { useState } from "react";
import { ChapterOneActivityLayout } from "./ChapterOneActivityLayout";
import { useInterfaceLanguage } from "../../../app/src/InterfaceLanguage";
import { pageHash } from "../../../app/src/navigation";
import { pendingChapterOneLessons } from "../ui/learning-progress";
import "./lesson-two-activity.css";

const desks = [
  {
    id: "rule",
    title: { en: "Rule desk", ur: "قاعدے کی میز" },
    hint: {
      en: "Follows an exact instruction",
      ur: "مقررہ ہدایت پر عمل کرتا ہے",
    },
  },
  {
    id: "ai",
    title: { en: "AI desk", ur: "اے آئی کی میز" },
    hint: {
      en: "Uses past examples to make a guess",
      ur: "پچھلی مثالوں سے اندازہ لگاتا ہے",
    },
  },
] as const;

type Desk = (typeof desks)[number]["id"];

const requests = [
  {
    id: "shelf",
    desk: "rule",
    title: { en: "Find a book by its number", ur: "نمبر سے کتاب ڈھونڈیں" },
    request: { en: "Where is book 204?", ur: "کتاب نمبر ۲۰۴ کہاں ہے؟" },
    result: {
      en: "Book 204 is on Shelf B.",
      ur: "کتاب نمبر ۲۰۴ شیلف بی پر ہے۔",
    },
    why: {
      en: "The catalog looks up the exact number.",
      ur: "فہرست میں یہی نمبر تلاش کیا جاتا ہے۔",
    },
  },
  {
    id: "recommend",
    desk: "ai",
    title: {
      en: "Suggest a book I might like",
      ur: "میری پسند کی کتاب تجویز کریں",
    },
    request: {
      en: "I liked two space books. What should I read next?",
      ur: "مجھے خلا پر دو کتابیں پسند آئیں۔ اب کیا پڑھوں؟",
    },
    result: {
      en: "You might like A Trip to Mars.",
      ur: "شاید آپ کو مریخ کا سفر پسند آئے۔",
    },
    why: {
      en: "AI uses past reading choices to guess what you might enjoy.",
      ur: "اے آئی پچھلی پسند سے اندازہ لگاتا ہے کہ آپ کو کیا اچھا لگ سکتا ہے۔",
    },
  },
  {
    id: "return",
    desk: "rule",
    title: { en: "Work out the return day", ur: "واپسی کا دن معلوم کریں" },
    request: {
      en: "I borrowed it on Monday. I can keep it for 7 days.",
      ur: "میں نے پیر کو کتاب لی۔ میں اسے ۷ دن رکھ سکتا ہوں۔",
    },
    result: { en: "Return it next Monday.", ur: "کتاب اگلے پیر واپس کریں۔" },
    why: {
      en: "The app follows the same rule each time: add 7 days.",
      ur: "ایپ ہر بار اسی قاعدے پر عمل کرتی ہے: ۷ دن جمع کریں۔",
    },
  },
  {
    id: "topic",
    desk: "ai",
    title: {
      en: "Guess what a new book is about",
      ur: "نئی کتاب کا موضوع بتائیں",
    },
    request: {
      en: "The blurb mentions rockets, planets and the Moon.",
      ur: "تعارف میں راکٹوں، سیاروں اور چاند کا ذکر ہے۔",
    },
    result: { en: "Likely topic: space.", ur: "ممکنہ موضوع: خلا۔" },
    why: {
      en: "An AI tool can learn clues from book blurbs with known topics.",
      ur: "اے آئی معلوم موضوعات والی کتابوں کے تعارف سے اشارے سیکھ سکتا ہے۔",
    },
  },
] as const;

const dragType = "application/x-learnai-library-request";

export function LessonTwoActivity() {
  const { language } = useInterfaceLanguage();
  const u = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Desk>();
  const [dragging, setDragging] = useState(false);
  const [over, setOver] = useState<Desk>();
  const request = requests[index];
  const correct = answer === request?.desk;
  const quizReady = pendingChapterOneLessons().length === 0;

  function choose(desk: Desk) {
    if (!correct) setAnswer(desk);
    setDragging(false);
    setOver(undefined);
  }

  function moveTo(nextIndex: number) {
    setIndex(nextIndex);
    setAnswer(undefined);
    setDragging(false);
    setOver(undefined);
  }

  return (
    <ChapterOneActivityLayout
      lesson="1.2"
      title={u("Run the School Library", "اسکول کی لائبریری چلائیں")}
      instruction={u(
        "Drag each request to the right desk, or click the desk to choose it.",
        "ہر درخواست صحیح میز پر کھینچ کر رکھیں، یا میز پر کلک کریں۔",
      )}
    >
      {request ? (
        <section className="ai-intro-player course-player chapter-one-activity-player">
          <article
            key={request.id}
            className="library-request"
            draggable={!correct}
            data-dragging={dragging}
            onDragStart={(event) => {
              event.dataTransfer.setData(dragType, request.id);
              event.dataTransfer.effectAllowed = "move";
              setDragging(true);
            }}
            onDragEnd={() => {
              setDragging(false);
              setOver(undefined);
            }}
          >
            <p className="library-counter">
              {u("Request", "درخواست")} {index + 1} / {requests.length}
            </p>
            <h2>{request.title[language]}</h2>
            <p>{request.request[language]}</p>
          </article>
          <div className="library-desks">
            {desks.map((desk) => (
              <button
                type="button"
                key={desk.id}
                className="library-desk"
                data-desk={desk.id}
                data-over={over === desk.id}
                data-result={
                  answer === desk.id
                    ? correct
                      ? "correct"
                      : "retry"
                    : undefined
                }
                disabled={correct}
                onClick={() => choose(desk.id)}
                onDragOver={(event) => {
                  if (correct || !event.dataTransfer.types.includes(dragType))
                    return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                  setOver(desk.id);
                }}
                onDragLeave={(event) => {
                  if (
                    event.relatedTarget instanceof Node &&
                    event.currentTarget.contains(event.relatedTarget)
                  )
                    return;
                  setOver(undefined);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  if (event.dataTransfer.getData(dragType) === request.id)
                    choose(desk.id);
                }}
              >
                <span className="library-desk-books" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <strong>{desk.title[language]}</strong>
                <span>{desk.hint[language]}</span>
                {over === desk.id && (
                  <span className="library-drop-label">
                    {u("Release here", "یہاں چھوڑیں")}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="library-feedback" role="status">
            {correct ? (
              <>
                <strong>✓ {request.result[language]}</strong>
                <p>{request.why[language]}</p>
              </>
            ) : (
              answer && (
                <p>
                  {answer === "rule"
                    ? u(
                        "This request asks for a guess. Try the other desk.",
                        "یہ درخواست اندازہ مانگتی ہے۔ دوسری میز آزمائیں۔",
                      )
                    : u(
                        "This request has an exact answer. Try the other desk.",
                        "اس درخواست کا ایک مقررہ جواب ہے۔ دوسری میز آزمائیں۔",
                      )}
                </p>
              )
            )}
          </div>
          {correct && (
            <button
              type="button"
              className="primary library-next"
              onClick={() => moveTo(index + 1)}
            >
              {index + 1 === requests.length
                ? u("Finish activity", "سرگرمی مکمل کریں")
                : u("Next request", "اگلی درخواست")}
            </button>
          )}
        </section>
      ) : (
        <section className="ai-intro-player course-player chapter-one-activity-player">
          <h2>
            {u(
              "All four requests sorted",
              "چاروں درخواستیں صحیح میز پر پہنچ گئیں",
            )}
          </h2>
          <p>
            {u(
              "Ordinary software can follow an exact rule. AI can use examples to make a guess, and you can check that guess.",
              "عام سافٹ ویئر مقررہ قاعدے پر چل سکتا ہے۔ اے آئی مثالوں سے اندازہ لگا سکتا ہے، اور آپ اس اندازے کو جانچ سکتے ہیں۔",
            )}
          </p>
          <div className="library-actions">
            <button type="button" onClick={() => moveTo(0)}>
              {u("Play again", "دوبارہ کھیلیں")}
            </button>
            {quizReady && (
              <a className="primary" href={pageHash("quiz")}>
                {u("Open chapter quiz", "باب کی جانچ کھولیں")}
              </a>
            )}
          </div>
        </section>
      )}
    </ChapterOneActivityLayout>
  );
}
