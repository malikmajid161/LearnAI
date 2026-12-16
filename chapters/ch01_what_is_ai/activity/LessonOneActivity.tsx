import { useState } from "react";
import { ChapterOneActivityLayout } from "./ChapterOneActivityLayout";
import { ObjectLab } from "./ObjectLab";
import { useInterfaceLanguage } from "../../../app/src/InterfaceLanguage";
import { pageHash } from "../../../app/src/navigation";
import { compareDemoFace, demoFaces } from "../ui/visual-learning/DemoFace";
import studentPortrait from "./assets/scanner-student.webp";
import { recordCourseProgress } from "../../../app/src/features/access/course-progress";
import visitorPortrait from "./assets/scanner-visitor.webp";
import "./lesson-one-activity.css";

const copy = {
  title: {
    en: "Who Will the Scanner Recognize?",
    ur: "اسکینر کس کو پہچانے گا؟",
  },
  instruction: {
    en: "Drag a picture onto the scanner or click it. Try both pictures.",
    ur: "تصویر کھینچ کر اسکینر پر رکھیں یا اس پر کلک کریں۔ دونوں تصویریں آزمائیں۔",
  },
  scanner: { en: "School face scanner", ur: "اسکول کا چہرہ اسکینر" },
  drop: { en: "Drop picture here", ur: "تصویر یہاں رکھیں" },
  release: { en: "Release to scan", ur: "اسکین کے لیے چھوڑیں" },
  saved: { en: "Saved picture", ur: "محفوظ تصویر" },
  choices: { en: "Pictures to scan", ur: "اسکین کرنے کی تصویریں" },
  student: { en: "Student", ur: "طالب علم" },
  visitor: { en: "Visitor", ur: "مہمان" },
  ready: { en: "Ready to scan", ur: "اسکین کے لیے تیار" },
  match: {
    en: "✓ Face matched. Gate open.",
    ur: "✓ چہرہ مل گیا۔ دروازہ کھل گیا۔",
  },
  miss: {
    en: "✕ No match. Gate stays closed.",
    ur: "✕ چہرہ نہیں ملا۔ دروازہ بند ہے۔",
  },
  matchExplanation: {
    en: "The face is close enough to the saved picture, so the gate opens.",
    ur: "چہرہ محفوظ تصویر سے کافی ملتا ہے، اس لیے دروازہ کھل جاتا ہے۔",
  },
  missExplanation: {
    en: "The face is too different from the saved picture, so the gate stays closed.",
    ur: "چہرہ محفوظ تصویر سے کافی مختلف ہے، اس لیے دروازہ بند رہتا ہے۔",
  },
  guide: {
    en: "The dots show features a face scanner can compare.",
    ur: "نقطے وہ نشان دکھاتے ہیں جن کا چہرہ اسکینر موازنہ کر سکتا ہے۔",
  },
  gate: { en: "School entrance", ur: "اسکول کا داخلہ" },
  tryOther: { en: "Now try the other picture.", ur: "اب دوسری تصویر آزمائیں۔" },
  complete: {
    en: "You tried both pictures. The gate opened only for the face that matched the saved picture.",
    ur: "آپ نے دونوں تصویریں آزمائیں۔ دروازہ صرف اس چہرے کے لیے کھلا جو محفوظ تصویر سے ملا۔",
  },
  matchedCard: { en: "✓ Matched", ur: "✓ چہرہ مل گیا" },
  unmatchedCard: { en: "✕ No match", ur: "✕ چہرہ نہیں ملا" },
  progress: { en: "Pictures tried", ur: "آزمائی گئی تصویریں" },
  next: { en: "Open Lesson 1.2", ur: "سبق ۱.۲ کھولیں" },
  reset: { en: "Try again", ur: "دوبارہ آزمائیں" },
};

const pictures = ["student", "visitor"] as const;
type Picture = (typeof pictures)[number];
const portraits = { student: studentPortrait, visitor: visitorPortrait };
const facePoints = {
  student: {
    leftEye: 43.5,
    rightEye: 57.5,
    eyesY: 42.6,
    noseX: 50.3,
    noseY: 50.7,
  },
  visitor: {
    leftEye: 43.2,
    rightEye: 57.5,
    eyesY: 48,
    noseX: 50.5,
    noseY: 56.4,
  },
};
const pictureDragType = "application/x-learnai-practice-face";

function matchesSavedPicture(picture: Picture) {
  return compareDemoFace(demoFaces[pictures.indexOf(picture)]);
}

function Portrait({
  picture,
  markers,
}: {
  picture: Picture;
  markers?: boolean;
}) {
  const face = facePoints[picture];
  return (
    <span className="lesson-one-scan-portrait" data-markers={markers}>
      <img src={portraits[picture]} alt="" draggable={false} />
      {markers && (
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="lesson-one-face-points"
        >
          <path
            d={`M${face.leftEye} ${face.eyesY} H${face.rightEye} M${face.noseX} ${face.eyesY} V${face.noseY}`}
          />
          <circle cx={face.leftEye} cy={face.eyesY} r="2.4" />
          <circle cx={face.rightEye} cy={face.eyesY} r="2.4" />
          <circle cx={face.noseX} cy={face.noseY} r="2.4" />
        </svg>
      )}
    </span>
  );
}

export function LessonOneActivity() {
  const { language } = useInterfaceLanguage();
  const t = (key: keyof typeof copy) => copy[key][language];
  const [scanned, setScanned] = useState<{
    picture: Picture;
    attempt: number;
  }>();
  const [tried, setTried] = useState<Picture[]>([]);
  const [dragging, setDragging] = useState<Picture>();
  const [overScanner, setOverScanner] = useState(false);
  const match = scanned && matchesSavedPicture(scanned.picture);
  const finished = tried.length === pictures.length;

  function scan(picture: Picture) {
    if (!tried.includes(picture) && tried.length + 1 === pictures.length) {
      recordCourseProgress("activity.1");
    }
    setScanned((previous) => ({
      picture,
      attempt: (previous?.attempt ?? 0) + 1,
    }));
    setTried((previous) =>
      previous.includes(picture) ? previous : [...previous, picture],
    );
  }

  return (
    <ChapterOneActivityLayout
      lesson="1.1"
      title={t("title")}
      instruction={t("instruction")}
    >
      <ObjectLab />
      <div className="ai-intro-player course-player chapter-one-activity-player lesson-one-lab-grid">
        <div className="lesson-one-lab-scene">
          <div className="lesson-one-lab-device">
            <strong>{t("scanner")}</strong>
            <div className="lesson-one-lab-evidence">
              <div>
                <Portrait picture="student" markers={Boolean(scanned)} />
                <span>{t("saved")}</span>
              </div>
              <div
                className="lesson-one-scan-target"
                data-over={overScanner}
                data-dragging={Boolean(dragging)}
                onDragOver={(event) => {
                  if (!event.dataTransfer.types.includes(pictureDragType))
                    return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "copy";
                  setOverScanner(true);
                }}
                onDragLeave={(event) => {
                  if (
                    event.relatedTarget instanceof Node &&
                    event.currentTarget.contains(event.relatedTarget)
                  )
                    return;
                  setOverScanner(false);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  setOverScanner(false);
                  setDragging(undefined);
                  const picture = event.dataTransfer.getData(pictureDragType);
                  if (picture === "student" || picture === "visitor")
                    scan(picture);
                }}
              >
                {overScanner ? (
                  <span>{t("release")}</span>
                ) : scanned ? (
                  <div
                    className="lesson-one-scan-preview"
                    key={scanned.attempt}
                  >
                    <Portrait picture={scanned.picture} markers />
                    <span>{t(scanned.picture)}</span>
                  </div>
                ) : (
                  <span>{t("drop")}</span>
                )}
              </div>
            </div>
            <div
              className="lesson-one-school-gate"
              data-open={Boolean(match)}
              aria-hidden="true"
            >
              <span>{t("gate")}</span>
              <div className="lesson-one-gate-frame">
                <div className="lesson-one-gate-door" />
                <div className="lesson-one-gate-door" />
              </div>
            </div>
            <output
              data-result={scanned ? (match ? "match" : "miss") : undefined}
            >
              <strong>
                {t(scanned ? (match ? "match" : "miss") : "ready")}
              </strong>
              {scanned && (
                <span>{t(match ? "matchExplanation" : "missExplanation")}</span>
              )}
            </output>
          </div>
        </div>
        <div className="lesson-one-lab-controls">
          <h2>{t("choices")}</h2>
          <div className="lesson-one-picture-choices">
            {pictures.map((picture) => (
              <button
                type="button"
                key={picture}
                draggable
                data-dragging={dragging === picture}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "copy";
                  event.dataTransfer.setData(pictureDragType, picture);
                  setDragging(picture);
                }}
                onDragEnd={() => {
                  setDragging(undefined);
                  setOverScanner(false);
                }}
                onClick={() => scan(picture)}
              >
                <Portrait picture={picture} />
                {t(picture)}
                {tried.includes(picture) && (
                  <span
                    className="lesson-one-card-result"
                    data-match={matchesSavedPicture(picture)}
                  >
                    {t(
                      matchesSavedPicture(picture)
                        ? "matchedCard"
                        : "unmatchedCard",
                    )}
                  </span>
                )}
              </button>
            ))}
          </div>
          <p role="status">
            {t("progress")} {tried.length} / {pictures.length}
          </p>
          {scanned && <p>{t("guide")}</p>}
          {scanned && (
            <p className="lesson-one-scan-tip" role="status">
              {t(finished ? "complete" : "tryOther")}
            </p>
          )}
          {finished && (
            <div className="lesson-one-scan-actions">
              <a className="primary" href={pageHash("lesson-two")}>
                {t("next")}
              </a>
              <button
                type="button"
                onClick={() => {
                  setScanned(undefined);
                  setTried([]);
                }}
              >
                {t("reset")}
              </button>
            </div>
          )}
        </div>
      </div>
    </ChapterOneActivityLayout>
  );
}
