# Story narration blockers — 16 December 2026

Expected: bundle matching English/Urdu speech for new 1.3 and Chapter 2 stories. No student records were involved in generation.

HeyGen: the 1.3 Sana/Robo recordings and the 2.1 Robo recording succeeded. The parallel 2.1 Sana request returned:

    Not enough monthly free speech allowance remains for this request.
    status_code: 402
    error_code: insufficient_credit
    retryable: false

The request was not retried. 2.2/2.3 requests were not submitted. The successful 2.1 Robo original was saved and aligned rather than discarded. The HeyGen Narrator workflow requires user approval before another generation or fallback after an error. A user question asking to use Microsoft voices is pending.

Urdu command (two attempts; first generated question.mp3 and question.json before failing):

    python tools/generate_story_urdu.py chapters/ch01_what_is_ai/lesson01_03_ai_in_everyday_life

Terminal failure:

    edge_tts.exceptions.NoAudioReceived: No audio was received. Please verify that your parameters are correct.

The second attempt skipped the successful matching clip and failed at the same next line. No further attempts were made. The zero-byte guess.mp3 was removed; successful originals and metadata remain. Player fallback uses timed Urdu captions with an explicit recording-unavailable notice. No contradictory English fallback recording is played.

Affected content: new story/voice directories only. Runtime integration is app/src/features/narrated-learning/StoryPlayer.tsx plus the lesson adapters. The remaining work requires a working speech provider or an approved fallback; UI and computed-content verification can proceed independently.


## Completion update — 16 December 2026

Owner authorized completing the Microsoft voice fallback. All 106 English/Urdu narration segments for 1.3 and 2.1–2.3 now pass tools/check_story_audio.py: decoded non-silent audio, exact script metadata and ordered speech timings. Chapter 2 human dialogue uses a male voice after the requested change to a boy. The internal speaker identifier remains for compatibility; captions say Data explorer. Earlier missing-audio notes describe resolved failures.

Full 1.3 English and Urdu browser runs reached the end and saved completion. Its chapter card displayed 1/3 complete for an isolated test student. Scoped progress tests passed, including separate students and failed-save reporting.

Chapters 2–4 use distinct live articulated 3D male guides, cute clean robots, separate generated rooms and different demonstration step wording. Arms, elbows, hands, legs and approximate speaking mouths follow the narration clock. A task reaches, picks up, carries, places and inspects an example, then holds its final state. Existing computation and records are preserved. These are stylized low-poly live characters, not cinematic video or phoneme-accurate lip sync.

Desktop typecheck, 106-segment audio audit, progress tests, deterministic motion/replay/end-hold assertions and production build passed. Build: C:/Users/Admin/AppData/Local/Temp/learnai-final-story-build. Existing large-bundle warning remains. Chapter 2 3D render was viewed with no console errors/warnings. Final follow-up browser checks could not run because local browser access became unavailable. Chapter 3/4 final visual review, full keyboard matrix, human audio listening and target i3 performance remain unverified. No independent/human finalization is claimed.
