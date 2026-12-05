# Guided learning for Chapters 3–4

Owner: Majid. Source code stays here; scripts, narration and practical task text stay in each chapter lesson folder under content/chapters.

- catalog.ts: canonical lesson content and bilingual string resolution.
- computation.ts: bounded deterministic learning algorithms.
- scene-state.ts: converts current inputs into computed visual state.
- LessonStage.tsx: fixed-direction scene frame; no model logic.
- ObjectScenes.tsx: ball sorting, separate training/test trays and book shelves.
- InspectionScenes.tsx: fruit scanner, four error baskets and garden water comparisons.
- packages/stage/src/LearningObject.tsx: neutral object artwork, independent of lesson logic.
- GuidedPlayer.tsx: narration clock, captions, seeking, settings and scene handoff.
- GuidedCourse.tsx: chapter and lesson navigation.
- GuidedPractice.tsx: assessment session, whole-attempt submission and outcomes.
- GuidedTask.tsx: ordering, classification and choice controls with keyboard alternatives.
- guided-learning.css: consistent spacing, responsive layout and control contrast.

Tests: apps/desktop/tests/guided-calculations.test.ts. Narration authoring/validation: apps/desktop/scripts/_guided_. Independent activities and durable Progress remain separate providers, not implemented here. Mixed practical task JSON is internal pending the shared schema extension.

Presentation gestures: packages/stage/src/presentation.ts. English mouth activity uses measured audio/en/mouth-energy.json, authored with apps/desktop/scripts/build_guided_mouth_energy.py. Regenerate those envelopes when a narration recording changes. It is energy-driven activity, not phoneme alignment.
