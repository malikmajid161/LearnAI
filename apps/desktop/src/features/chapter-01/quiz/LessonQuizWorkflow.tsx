import { HeaderAccount } from "../../access/HeaderAccount";
// Coordinates practical quiz work, decision questions and whole-attempt review. Owner: Majid.
import { useRef, useState } from "react";
import {
  gradeAttempt,
  gradePracticalQuiz,
  moveQuizCard,
  placeQuizCard,
  type Attempt,
  type submitAttempt,
} from "@learnai/quiz";
import workflow from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/quiz-workflow.json";
import questionStrings from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/practice-strings.json";
import { BrandLogo } from "../../../BrandLogo";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../../InterfaceLanguage";
import { LessonPractice } from "./LessonPractice";
import { SortQuizTask, OrderQuizTask, RepairQuizTask } from "./WorkflowTasks";
import { runRepairComparison } from "./workflow-model";
import "./quiz-workflow.css";

/** Keep every practical response when moving between steps; submit the combined work once. */
export function LessonQuizWorkflow({
  onBack,
  onOutcomes,
}: {
  onBack: () => void;
  onOutcomes?: (events: NonNullable<ReturnType<typeof submitAttempt>>) => void;
}) {
  const { language } = useInterfaceLanguage();
  const dictionary = workflow.strings as Record<
    string,
    { en: string; ur: string }
  >;
  const text = (key: string) => dictionary[key][language];
  const qtext = (key: string) =>
    (questionStrings.strings as Record<string, { en: string; ur: string }>)[
      key
    ][language];
  const [stage, setStage] = useState(0),
    [run, setRun] = useState(1);
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [order, setOrder] = useState([...workflow.initialOrder]),
    [orderTouched, setOrderTouched] = useState(false);
  const [name, setName] = useState<"usb" | "mouse">("mouse"),
    [ranRepair, setRanRepair] = useState(false);
  const [prediction, setPrediction] = useState(() =>
    runRepairComparison("mouse"),
  );
  const [reviewAttempt, setReviewAttempt] = useState<Attempt | null>(null);
  const [result, setResult] = useState<ReturnType<
    typeof gradePracticalQuiz
  > | null>(null);
  const completed = useRef(false);
  const sortReady = workflow.cards.every((card) =>
    workflow.destinations.includes(placements[card.id]),
  );
  const ready =
    stage === 0 ? sortReady : stage === 1 ? orderTouched : ranRepair;

  function place(card: string, target: string) {
    setPlacements((old) =>
      placeQuizCard(
        old,
        card,
        target,
        workflow.cards.map((item) => item.id),
        workflow.destinations,
      ),
    );
    setSelected(null);
  }
  function move(from: number, to: number) {
    if (from < 0 || to < 0 || from >= order.length || to >= order.length)
      return;
    setOrder((old) => moveQuizCard(old, from, to));
    setOrderTouched(true);
  }
  /** Use real response marks from both task types; never manufacture a MCQ response. */
  function finish(
    attempt: Attempt,
    events: NonNullable<ReturnType<typeof submitAttempt>>,
  ) {
    if (completed.current) return;
    const questions = gradeAttempt(attempt);
    const combined = gradePracticalQuiz({
      placements,
      placementKey: workflow.placementKey,
      order,
      orderKey: workflow.orderKey,
      repair: name,
      repairKey: workflow.repairKey,
      questionCorrect: questions.correct,
      questionAvailable: questions.total,
    });
    completed.current = true;
    setResult(combined);
    setReviewAttempt(attempt);
    setStage(4);
    const submitted = events.find((event) => event.type === "quiz_submitted");
    if (submitted)
      onOutcomes?.([
        {
          ...submitted,
          data: { ...submitted.data, score: combined.score, attempts: run },
        },
      ]);
  }
  /** Reset practical work and questions together for a genuine whole-practice retry. */
  function retry() {
    setPlacements({});
    setSelected(null);
    setOrder([...workflow.initialOrder]);
    setOrderTouched(false);
    setName("mouse");
    setPrediction(runRepairComparison("mouse"));
    setRanRepair(false);
    setReviewAttempt(null);
    setResult(null);
    completed.current = false;
    setRun(run + 1);
    setStage(0);
  }
  const steps = (
    <ol className="qwf-steps" aria-label={text("stageLabel")}>
      {[0, 1, 2, 3].map((step) => (
        <li key={step} aria-current={stage === step ? "step" : undefined}>
          <span aria-hidden="true">{step + 1}</span>
          {text(`stage${step + 1}`)}
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <div
        className="app-shell lesson-practice quiz-workflow"
        dir={language === "ur" ? "rtl" : "ltr"}
        hidden={stage === 3}
      >
        <header className="topbar">
          <a className="brand" href="#/home">
            <BrandLogo />
          </a>
          <button type="button" onClick={onBack}>
            {text("back")}
          </button>
          <InterfaceLanguageSwitch />
          <HeaderAccount />
        </header>
        <main className="lesson-practice-main">
          <header className="lesson-practice-heading">
            <h1>{text(result ? "reviewTitle" : "title")}</h1>
            <p>{text(result ? "reviewIntro" : "intro")}</p>
          </header>
          {!result && steps}
          <section className="lesson-practice-card">
            {stage === 0 && (
              <SortQuizTask
                placements={placements}
                selected={selected}
                onSelect={setSelected}
                onPlace={place}
                text={text}
              />
            )}
            {stage === 1 && (
              <>
                <OrderQuizTask order={order} onMove={move} text={text} />
                {!orderTouched && <p>{text("arrangePrompt")}</p>}
              </>
            )}
            {stage === 2 && (
              <>
                <RepairQuizTask
                  name={name}
                  prediction={prediction.label}
                  text={text}
                  onName={(value) => {
                    setName(value);
                    setRanRepair(false);
                  }}
                  onRun={() => {
                    setPrediction(runRepairComparison(name));
                    setRanRepair(true);
                  }}
                />
                {!ranRepair && <p>{text("runPrompt")}</p>}
              </>
            )}
            {stage < 3 && (
              <div className="lesson-practice-actions">
                <button
                  type="button"
                  disabled={stage === 0}
                  onClick={() => setStage(stage - 1)}
                >
                  {text("previous")}
                </button>
                <button
                  type="button"
                  className="primary"
                  disabled={!ready}
                  onClick={() => setStage(stage + 1)}
                >
                  {text(stage === 2 ? "questions" : "next")}
                </button>
              </div>
            )}
            {result && reviewAttempt && (
              <div className="qwf-review">
                <p className="qwf-computed" aria-label={text("practiceResult")}>
                  <strong>{text("practiceResult")}</strong>
                  <span dir="ltr">
                    {result.correct} / {result.available} ·{" "}
                    {Math.round(result.score * 100)}%
                  </span>
                </p>
                <h2>{text("stage1")}</h2>
                <ul>
                  {result.placements.map((item) => (
                    <li key={item.id}>
                      <strong>{text(item.id)}</strong>:{" "}
                      {text(placements[item.id])} ·{" "}
                      {text(item.correct ? "correct" : "revise")}
                      {!item.correct && (
                        <>
                          {" "}
                          · {text("correctChoice")}:{" "}
                          {text(
                            (workflow.placementKey as Record<string, string>)[
                              item.id
                            ],
                          )}
                        </>
                      )}
                    </li>
                  ))}
                </ul>
                <p>{text("sortWhy")}</p>
                <h2>{text("stage2")}</h2>
                <p>{text("yourOrder")}</p>
                <ol>
                  {order.map((id) => (
                    <li key={id}>{text(id)}</li>
                  ))}
                </ol>
                <p>{text("correctOrder")}</p>
                <ol>
                  {workflow.orderKey.map((id) => (
                    <li key={id}>{text(id)}</li>
                  ))}
                </ol>
                <p>{text("orderWhy")}</p>
                <h2>{text("stage3")}</h2>
                <p>
                  {text("yourChoice")}: {text(name)} · {text("computedAnswer")}:{" "}
                  {text(prediction.label)}
                </p>
                <p>
                  <strong>
                    {text(result.repairCorrect ? "correct" : "revise")}
                  </strong>
                </p>
                <p>{text("repairWhy")}</p>
                <details>
                  <summary>{text("questionReview")}</summary>
                  {reviewAttempt.questions.map((question) => {
                    const answer = question.options.find(
                      (option) =>
                        option.id === reviewAttempt.answers[question.id],
                    );
                    const correctAnswer = question.options.find(
                      (option) => option.id === question.correctOptionId,
                    )!;
                    return (
                      <article key={question.id}>
                        <h3>{qtext(question.stem)}</h3>
                        <p>
                          {text("yourChoice")}: {answer && qtext(answer.text)}
                        </p>
                        <p>
                          {text("correctChoice")}: {qtext(correctAnswer.text)}
                        </p>
                        <p>{qtext(question.explanation)}</p>
                      </article>
                    );
                  })}
                </details>
                <div className="lesson-practice-actions">
                  <button type="button" className="primary" onClick={retry}>
                    {text("retry")}
                  </button>
                  <button type="button" onClick={onBack}>
                    {text("back")}
                  </button>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
      <div className="qwf-question-stage" hidden={stage !== 3}>
        <LessonPractice
          key={run}
          attemptNumber={run}
          onBack={onBack}
          onPracticeComplete={finish}
          beforeQuestions={
            <>
              {steps}
              <button type="button" onClick={() => setStage(2)}>
                {text("previous")}
              </button>
            </>
          }
        />
      </div>
    </>
  );
}
