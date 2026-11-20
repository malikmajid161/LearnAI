import { useEffect, useRef, useState } from "react";
import { romanLesson } from "./roman-urdu";
import { lessonAudio } from "./lesson-audio";
export function VoiceLesson({
  active,
  simulationRunning,
  onListen,
}: {
  active: boolean;
  simulationRunning: boolean;
  onListen: () => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (!active || simulationRunning) audio.current?.pause();
  }, [active, simulationRunning]);
  const [page, setPage] = useState(0);
  const lesson = romanLesson[page];
  return (
    <div className="voice-lesson" dir="ltr" lang="ur-Latn">
      <h2>Teacher ki Roman Urdu class</h2>
      <p className="voice-note">Is explanation ki awaaz · Priti</p>
      <audio
        ref={audio}
        onPlay={onListen}
        key={lesson.id}
        controls
        preload="metadata"
        src={lessonAudio(lesson.id)}
        aria-label="Lesson explanation voice"
      />
      <p className="voice-note">
        Play dabao: neeche likhi hui explanation isi section ki audio mein suno.
      </p>
      <article aria-live="polite">
        <h3>{lesson.title}</h3>
        <p>{lesson.text}</p>
      </article>
      <div className="lesson-pages">
        <button onClick={() => setPage((p) => p - 1)} disabled={page === 0}>
          ← Pichla
        </button>
        <span>
          {page + 1} / {romanLesson.length}
        </span>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={page === romanLesson.length - 1}
        >
          Agla →
        </button>
      </div>
      <p className="voice-note">
        “Explain each step” on rakho: simulation har asli error aur weight
        update samjhayegi. Exact numbers board par live dikhte hain.
      </p>
    </div>
  );
}
