# Shared lecture and navigation review — 16 December 2026

Owner requested matching the 2.1 interface, starting with 1.1, and consistent voices.
Builder: Majid's Codex. Changes are local; no commit or push was performed.

## Implemented

- All 13 available lectures share LectureHeading, StoryPlayer and LectureFooter.
  The desktop frame is 16:9, with the same chapter-navigation area, captions,
  timeline, playback controls, transcript and learning/activity/quiz navigation.
  A scrollable two-row chapter list keeps longer lessons from pushing the stage down.
- Chapter 1 uses its existing empty classroom background and animated 3D cast.
  Chapters 2, 3 and 4 retain their separate rooms, characters and teaching methods.
- 1.1 retains its bilingual script and computed simplified face comparison.
  1.2 explains fixed instructions before the road example, then uses the existing
  camera model, including reversed-label training. Chapters 3–4 use existing calculations.
- 2.0 has a narrated observe/record/predict/check sequence, separate activity and quiz.
- English: en-US-GuyNeural. Urdu: ur-IN-SalmanNeural. Narrator +12Hz, Robo +0Hz,
  consistently across every lecture, using the 2.1 narrator profile. Original recordings
  remain present; the shared player prefers the uniform-v1 profile.
- Detailed diagrams can be enlarged in a native modal. Opening pauses playback;
  Escape closes it and restores focus. The stage does not mirror in Urdu.
- All lesson quizzes use mixed ordering, matching, numeric and short-answer tasks:
  55 tasks over 13 lessons. Empty responses score zero; matching/ordering allow partial
  credit. Answers, attempt identity and submission reason survive session reloads.
- Focus loss produces one warning per departure, deduplicating blur/visibility events.
  The third warning submits current answers once. Internal navigation is intercepted
  during an attempt. This detects departures; it does not disable OS/browser switching.
- Fixed missing dashboard 1.3 title, enabled 2.0 phase tabs, and aligned canonical
  activity/quiz URLs while preserving existing aliases and student records.

## Verification performed

- Desktop TypeScript check passed.
- Production build passed to `%TEMP%/learnai-aligned-course-build`. Existing large-chunk
  warning remains; performance on an i3/4GB school PC has not been measured.
- `python tools/check_story_audio.py`: 282 English/Urdu segments, exact script metadata,
  same voice/pitch profiles, decoded non-silent audio, ordered caption timestamps.
  This is an automated audio check, not a complete human listening review.
- `node tools/check-course-routes.mjs` and the same command with `ur`: 49 routes per
  language render; all 13 lectures have one shared heading/player/footer and bundled
  initial narration; activity/quiz links resolve without a home fallback.
- `node tools/check-mixed-quizzes.mjs`: all 55 tasks, bilingual content, accepted Urdu
  terms/digits, partial scores, empty scores, three-warning policy and deduplication.
- `node tools/check-quiz-dom.mjs`: mounted warning/navigation behavior; all 13 quizzes
  auto-submit, grade zero for unanswered tasks and restore results; diagram modal
  pauses playback and restores keyboard focus on cancel.
- `node tools/check-story-progress.mjs`: student isolation, teacher-readable summaries,
  Chapter 2 persistence and explicit storage-failure handling passed.
- Native Chrome visual review opened 1.1, 1.2, 1.3, 2.0, 2.1, 2.2, 2.3, 3.1, 3.2,
  3.3, 4.1, 4.2 and 4.3. Also reviewed the Chapter 2 overview, quiz introduction,
  separate activity, diagram modal/Escape, Urdu RTL and dark theme. Initial English/light
  preference was restored. No real student quiz was started or submitted during this review.
  This is not a claim of visual inspection of every activity or account page.

The two DOM/route scripts use jsdom 26.1.0 from the root devDependencies. Install with `npm ci`; jsdom is not shipped with the app.

During development Vite cached an empty glob for 2.0 recordings created after its first
transform. Invalidating that source resolved the preview; fresh SSR and production builds
include the recordings. The final source catalogues were refreshed after audio generation.
