# Lesson 1.3 — narrated character story

Implemented the owner-approved AI in everyday life topic as a 17-beat Sana/Robo dialogue. Learning now plays as a narrated character scene without learner tasks. It includes separate 1.3 activity and quiz routes, a chapter card, corrected three-lesson Chapter 1 quiz prerequisites and scoped completion storage.

The recommendation model calculates topic frequency from example views. The story uses the same function as the independent activity. Equal scores produce tied suggestions; empty/invalid history produces no result. Photo-search and voice-typing scenes explain the mechanism without pretending to run recognizers.

English voices: HeyGen Voice Annie / Lewis. Two original WAV masters total about 130 seconds before segment-bound trimming. Segment and caption timing comes from provider character alignment. Character speaking movement is approximate, not phoneme animation. Scene seeks preserve the intended audio interval, and completion requires viewing at least 80% of each beat. Navigation alone does not complete the lesson.

Source: story.json, voice/manifest.json, voice/source.json. Original project-owned artwork: assets/everyday-life.png and assets/sana-robo.png. Both were generated with built-in image generation. Native vector lesson icons are in ui/lesson-01-03/EverydayArt.tsx. The classroom and transport are in app/src/features/narrated-learning/.

Verification: desktop typecheck and production build passed. Recommendation empty/invalid/tied/changed-input and Chapter 2 numerical outcomes passed Node assertions. tools/check-story-progress.mjs passed for two separate mock students, teacher-readable aggregate records, persisted Chapter 2 sections, and failed-write reporting. Browser checks verified loaded narration, advancing audio time, automatic scene changes, pause, scene navigation and a 3/4 quiz result with feedback and save confirmation. Visual checks covered dark/light, English/Urdu and 390/768/1280 viewport overrides across representative screens. Full keyboard completion, a complete uninterrupted narration run, target hardware and independent review remain pending.

Urdu limitation: the first line is recorded with Microsoft Urdu neural speech; subsequent requests returned NoAudioReceived twice. Unavailable lines explicitly use timed Urdu captions. No English audio is played beneath Urdu captions. The failed zero-byte output was removed. Chapter 2 narration allowance and fallback approval are tracked in plans/L1.3-and-chapter-two-story.md.

Full workspace typecheck still has missing vitest declarations in legacy package tests, recorded in docs/lesson-1.2-clarity-review.md. Production output reports the existing large-bundle warning. No human or independent-AI finalization is claimed.

Viva questions:

1. Why is the recommender a real computed demonstration? It builds an interest profile from selected history and ranks unseen topic-tagged items from that profile; the outcome is not embedded in the animation.
2. Does a topic score mean the probability Sana will like the video? No; it is the share of example views in that topic. The UI explains this limitation.
3. Is this a pre-rendered video? No. React renders a stateful scene driven by the local narration clock; static artwork is only one asset in that scene.


## Completion update — 16 December 2026

Owner authorized completing the Microsoft voice fallback. All 106 English/Urdu narration segments for 1.3 and 2.1–2.3 now pass tools/check_story_audio.py: decoded non-silent audio, exact script metadata and ordered speech timings. Chapter 2 human dialogue uses a male voice after the requested change to a boy. The internal speaker identifier remains for compatibility; captions say Data explorer. Earlier missing-audio notes describe resolved failures.

Full 1.3 English and Urdu browser runs reached the end and saved completion. Its chapter card displayed 1/3 complete for an isolated test student. Scoped progress tests passed, including separate students and failed-save reporting.

Chapters 2–4 use distinct live articulated 3D male guides, cute clean robots, separate generated rooms and different demonstration step wording. Arms, elbows, hands, legs and approximate speaking mouths follow the narration clock. A task reaches, picks up, carries, places and inspects an example, then holds its final state. Existing computation and records are preserved. These are stylized low-poly live characters, not cinematic video or phoneme-accurate lip sync.

Desktop typecheck, 106-segment audio audit, progress tests, deterministic motion/replay/end-hold assertions and production build passed. Build: C:/Users/Admin/AppData/Local/Temp/learnai-final-story-build. Existing large-bundle warning remains. Chapter 2 3D render was viewed with no console errors/warnings. Final follow-up browser checks could not run because local browser access became unavailable. Chapter 3/4 final visual review, full keyboard matrix, human audio listening and target i3 performance remain unverified. No independent/human finalization is claimed.
