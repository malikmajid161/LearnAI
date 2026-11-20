import { useState } from "react";
import { romanLesson } from "./roman-urdu";
import voiceReference from "../../../content/reference/voice/teacher-reference.m4a?url";
export function VoiceLesson() {
  const [page, setPage] = useState(0);
  const lesson = romanLesson[page];
  return (
    <div className="voice-lesson" dir="ltr" lang="ur-Latn">
      <h2>Teacher ki Roman Urdu class</h2>
      <p className="voice-note">Aap ka original voice reference:</p>
      <audio
        controls
        preload="metadata"
        src={voiceReference}
        aria-label="Teacher voice reference"
      />
      <p className="voice-note">
        Yeh aap ki di hui recording hai. Neeche ke naye jumlon ki isi voice mein
        recordings abhi pending hain.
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
        update ko Roman Urdu mein batayegi.
      </p>
    </div>
  );
}
