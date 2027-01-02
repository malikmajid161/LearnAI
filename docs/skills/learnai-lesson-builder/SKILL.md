---
name: learnai-lesson-builder
description: Continue LearnAI bilingual lesson explanations and offline live simulations in the current lesson players.
---

# Lesson continuation · builder:majid

Read AGENTS.md and the latest PR checkpoint first. Fetch the PR head, inspect diffs and run the current baseline. Preserve local edits. Coordinate before touching a batch marked active. If the builder stops, resume at the first unfinished lesson on a branch off this PR head. Update this thread with files, commit, evidence, unknowns and next prefix. No automatic reply loops. Never merge or push main.

## Teaching workflow

1. Audit the actual narration, bridge, scene and follow-up question together. Keep the grade 9–10 learner in mind. Verify each mechanism with primary or academic guidance. Record exact URLs, what was checked and limitations. Never claim teacher review. No copied course assets, scripts or voices.
2. Connect a previous idea to one familiar situation. Explain what goes in, what changes inside, and why the result changes. Show one worked numerical or observable case before asking. Use natural, plain English and Urdu, RTL with isolated numbers. Keep questions after explanation and interaction. Explain wrong answers and let learners retry.
3. Keep the experience like a continuous narrated film with controls on the same lesson page. Pause on input. Compute results locally, show the input and changing result together and explain extreme cases. Distinguish classroom rules and sample data from real model training, real retrieval and measured scores. No random decorative graphs. Preserve recordings, captions and timings. New narration requires matching reviewed scripts and separate recording verification. Never upload student audio.
4. Follow the Majid UI approach. Keep the established blue palette, clean hierarchy, no permanent side panel, compact hamburger and aligned player controls. Keep Parts, zoom, fullscreen, notes, mind map, transcript, copy link and Ask with on-device voice. Keep touch targets generous, keyboard support, dark mode and reduced motion. Use Honehaar and M Tool as inspiration only. For a redesign inspect fresh Dribbble and primary design references and record findings. Use displacement, clearcoat, ambient occlusion, HDRI, roughness, planar reflections, particles, volumetric fog, depth of field and grading only when supported and educational. Prefer crisp lightweight SVG for diagrams.
5. Work in app/src/features/story-theatre (bridges, LessonLab, WorkedExample, StudyTools, StoryTheatre) and narrated-learning/StoryPlayer. Keep activities, teacher flows, quizzes, unlock rules, progress and student data intact. No changes to other owners’ work. Audio assets for locked lessons exist locally and may be absent on this branch. Never infer a route is unlocked.
6. Test each parameter at both ends and a boundary. Test keyboard, narrow phone, desktop, English/Urdu, both themes, no overflow, playback pause, question order and retries. Measure loading. Run npm run typecheck --workspace app, npm test and npm run build --workspace app. Test locked components with fixtures, never bypass access in the product. Keep device, language and instructor checks distinct.

## Research map

- [1.1–1.2, 2.2, 3.1 • labelled training versus prediction](https://developers.google.com/machine-learning/intro-to-ml/supervised)
- [1.3 • scoring candidates and re-ranking](https://developers.google.com/machine-learning/recommendation/overview/types)
- [2.3, 3.2 • split by original example and avoid leakage](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets)
- [3.3 • grouping depends on similarity](https://developers.google.com/machine-learning/clustering/overview)
- [4.1–4.2 • accuracy and distinct errors](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall)
- [5.2 • gradient direction and step size](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent)
- [6.1–6.2 • local filters over image arrays](https://cs231n.github.io/convolutional-networks/)
- [8.1, 9.1 • token probabilities](https://developers.google.com/machine-learning/resources/intro-llms)
- [9.2–9.3 • task and output constraints](https://ai.google.dev/gemini-api/docs/prompting-strategies)
- [10.1 • aggregate metrics can hide group gaps](https://developers.google.com/machine-learning/crash-course/fairness/evaluating-for-bias)
- [10.3 • check independent sources](https://cor.inquirygroup.org/curriculum/collections/teaching-lateral-reading/)
- [10.2 • safeguard personal details](https://www.unicef.org/parenting/child-care/keep-your-child-safe-online)
- [2.0–2.1 • measurements versus categories](https://www150.statcan.gc.ca/n1/edu/power-pouvoir/ch8/5214817-eng.htm)
- [8.2 • retrieve supporting evidence before answering](https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview)
- [5.1 • weighted input combinations](https://developers.google.com/machine-learning/crash-course/neural-networks/nodes-hidden-layers)
- [4.3 • generalization gap](https://developers.google.com/machine-learning/crash-course/overfitting/overfitting)

## Scene detail checklist

Match materials to the lesson. Use procedural textures and displacement for ground, instancing and alpha-cut foliage for plants, soft contact shadows and ambient occlusion at contact points. Consider subsurface scattering for backlit leaves, roughness maps and clearcoat for painted objects, HDRI sky for natural lighting, planar reflection and animated normals for water. Consider emissive materials with bloom, particles, volumetric fog, depth of field and restrained color grading where appropriate. Keep text outside postprocessing. Measure cost, support reduced motion and provide a lightweight fallback. Do not label a visual approximation as a physical rendering pass. This is a design checklist, not a claim that every effect is running.

## In-lecture correction

The player itself is the interaction surface. Keep the spoken explanation first, cue a playable moment in the same frame at the relevant line, let students change the scene directly and give immediate, computed feedback. Include a reachable goal, optional help, reset, a follow-up question with retry and a way back to the exact playback point. Avoid a separate lab page or a slider for every lesson. Match the action to the concept, such as tapping scan landmarks, adjusting a traffic queue, swapping examples or choosing pixel shades. Never use game success as stored academic credit. Preserve bilingual captions and offline playback. Validate against real narration and phone screens. LiveMoment.tsx drives the active player. LessonLab.tsx alone is not a player test.
