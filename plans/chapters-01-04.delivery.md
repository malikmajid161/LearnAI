# Chapters 1–4 delivery contract

Scope clarification: builder:majid applies to lesson visuals and quizzes only. All activity deletion, replacement and rebuilding is assigned and authorized to builder:khuzaima under plans/all-chapters-activity-handoff.md.

Status: implementation authorized by Majid's direct continuation instruction, 26 November 2026.
Owner: Majid. Lock: builder:majid. Branch: build/cleanup-01. Review channel: draft PR #18.

## Scope

Complete Majid's lesson scenes and quizzes in curriculum order: 1.1, 1.2, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 4.1, 4.2, 4.3. Preserve the locked SRDS baseline and existing tests. Never merge or push main. Do not add Khuzaima features. A scene with an unavailable activity provider is not a finalized whole lesson.

## Owner change to delivery order

Majid subsequently instructed: “4 chapters bana tu lo phir ik ik test akrna”. Build all Chapters 1–4 lesson surfaces/content first, then perform the detailed per-lesson verification pass. This supersedes the earlier requirement to finish every manual test before constructing the following lesson. Continue basic compilation checks to avoid stacking broken code. Keep all unverified work clearly marked; this does not waive the final tests, ownership rules, locked SRS or honest narration/provider gaps.

## Additional owner instructions — 26 November 2026

The intended audience includes students across Pakistan with different prior knowledge and learning speeds. Deliver a dependable application with interesting stories, smooth live visual explanations, practical experimentation and clear step-by-step navigation. Keep the locked SRS unchanged. For each concept provide an accessible core explanation, optional support and a deeper challenge; do not label children as low or high ability in the interface.

Questions, choices and explanations must be understandable on their own. Use everyday wording: a short USB rather than an unexplained compact design; an example and its name before technical terms such as evidence or label. Every distractor must represent a relevant misunderstanding. Remove unrelated joke answers such as a faster animation or classroom chair. Explain the correct answer with the visible scenario, then explain why the alternatives do not solve that problem. Detailed explanation should add concrete steps and reasoning, not harder vocabulary. Recheck both English and Urdu grammar and meaning.

Quiz includes practical scenario work, drag/drop with keyboard/tap equivalents, ordering, diagnosis and questions as one coherent workflow. Explain what to do, show what changed and provide a clear next step. Preserve whole-attempt retry and chapter assessment policy. This work belongs in Majid's Quiz paths; do not use it to build Khuzaima's independent activities.

Preserve the previously selected male voice and existing narration assets. A downloaded model.safetensors file is present (6601886504 bytes); its tensor-header data ends exactly at the file size. The header does not identify its source model. Verify the model configuration, tokenizer and approved voice provenance before using it; do not claim that a generic safetensors filename proves it is the approved source. Record missing full narration honestly. Do not replace it with an already rejected voice.

Browser wording review also flagged Lesson 1.2: “camera-informed controller”, “labelled examples” and metrics need plain definitions before use. Address these during that lesson's ordered pass, without abandoning the active Lesson 1.1 workflow.

## Per-lesson evidence

Before each task re-read AGENTS sections 3, 3A, 4, 4A, 6, 13 and the PR comments. Author a short lesson spec before product changes. Include concepts from the existing concept map, original English and Urdu narration, an everyday example, simple explanation, technical explanation, character actions, required assets, computed demonstrations, practice questions and activity handoff. Content holds data/assets only. Stage coordinates are left-to-right in either interface language.

Run contract validation, all module tests, lint, typecheck, production build and P0/contracts/player acceptance. Keep raw command output in a result evidence file; describe limitations separately. Verify the lesson in English and Urdu in the desktop runtime, including sound, captions, RTL, scoring and explanations. Post one status comment after each verified lesson and a chapter summary after its assessment is verified. A voice gap must name the missing recordings rather than substituting a rejected voice.

## Assessment boundary

Follow the locked SRDS: lesson checks are practice; chapter assessment is English, timed, scored and gates at 70%. Preserve the three scored attempts and later completion policy, concept-based replacement and whole-attempt history. Quiz emits events and never writes unlocks. Progression persistence, teacher grants and storage belong to Khuzaima; report unavailable provider behaviour instead of recreating it in Quiz.

## Open shared interface

PR #18 records that contracts/stubs contains no provider implementation. The Planner suggests scene-only adapters validated against existing schemas, with no invented final widget/outcome identifiers. Until an owner-approved interface is supplied, specify the required data and keep that integration explicitly pending. This does not block scene narration, visual calculations or question-bank authoring.

## Completion evidence

The final report must distinguish scene/quiz delivery, unavailable narration, provider stubs, native installer build, actual native run checks and target-machine checks. Passing web tests is not proof of native playback or Windows 10 i3/4 GB performance.

## Owner visual redesign — 30 November 2026

Majid supplied a Chapter 2.2 screen recording showing a tall, fragmented player and repeated scrolling between scene, reading, checkpoint and transport. He requested compact professional UI and original character-led physical demonstrations inspired by the supplied game reference, without copying its assets. He also reiterated practical mixed-format quiz tasks rather than MCQs alone.

Current slice: Chapter 2.2 workshop presentation in the existing Scene module, clock-driven pickup/walk/place, actual nearest-example result determines destination, bilingual keyed workshop labels. Put playback before optional explanation and checkpoint, collapse media preferences and reduce oversized scene/card spacing. Keep existing model functions and Khuzaima activity providers untouched. This is the first redesign slice, not completion of every lesson or quiz redesign.

Validation: existing Chapter 2 media tests 4/4; new workshop/transport tests 3/3; desktop typecheck; targeted lint; production build. Production build retains the existing large-chunk warning. No existing tests were changed. Live preview server is port 4330. The Codex panel-open tool returned queued; browser-control tools report local browser access unavailable, so visual browser/native verification is still pending. Do not describe it as manually verified. Full CI has pre-existing chapter/navigation test disputes pending owner review.

## Lesson 1.1 motion pass — owner instruction, 30 November 2026

Restart the visual polish at Lesson 1.1. Reference motion was inspected as a temporal contact sheet: short point-to-point walks, stops at pickup/drop-off, carried objects fixed to hands, and explicit action ordering. Build original art. This pass adds optional duration-based hand transitions in the generic Stage world (legacy instantaneous calls remain compatible), bounded articulated walking poses, Lesson 1.1 action durations, and compact two-column player UI with supporting notes below. No activity provider or model-answer changes. Verify stage tests, existing player/media tests, typecheck, lint/build and contract validation. Native visual review and the remaining lesson-wide redesign must be reported separately.

## Temporary L1.1 v2 design preview

Owner requested a temporary UI based on PR 23 before full lesson implementation. Dev-only route: `#/lesson/1.1/preview`. Scoped amber/green presentation, original DiscoveryRoom stage rig, eight short storyboard captions, existing recognizer used read-only for example changes, and one sortable practice task. This is not the eight-minute lesson, eight-question bank, final activity provider or completed narration. English and Urdu copy is in lesson preview.json; code is in Stage and desktop module folders, never content. The draft's proposed simulation.ts-in-content and Roman-only UI are not adopted.

Verified in the in-app browser: narrow layout screenshot; adding compact example changes unknown to USB; wrong-label toggle changes USB to Mouse; reordering task produces correct feedback; English/Urdu switch preserves state; reset to first story step. Stage 7/7 tests, desktop typecheck, targeted ESLint and production build pass. Existing build chunk-size warning remains. The earlier strict planted-feet test caught a floating-point end-pose residual; implementation now returns an exact rest pose at both endpoints, without changing the test. No installer update claimed for this temporary dev-only screen.


## Lesson 1.1 live rig and interface work in progress

Owner requires actual 3D character geometry with joints, not cut-up illustrations. Generated cast images are concept/reference art and Home/guide artwork only; they are not completed animated character models. Current procedural Stage rigs do not yet match the concept art quality. Do not mark the redesign complete or ship an installer claiming this quality gap is resolved.

Implemented: realistic object artwork, revised Home/access/guide presentation, activity presentation around the existing recognizer, and scene-local What-if controls in scenes 4–5 using the existing LessonLab reset/teach/query/test actions. Audio-cued Stage mouths distinguish rest, closed, open, wide, round and teeth; paused-clock audio updates invalidate rendering. Hip gait rotates forward/back, left-arm joints swing during walking, and reduced-motion disables gait.

Verification run: desktop and Stage typechecks passed; Stage tests 8/8 passed; targeted ESLint passed; production build passed before the final gait refinement, retaining large-chunk warnings; git diff --check passed. Final gait refinement passed both typechecks. Browser visual verification could not complete: the in-app browser failed attachment and then timed out focusing the existing preview tab. Natural motion, visual fidelity, Urdu layout and native target-hardware performance remain unverified. No active contracts, acceptance tests or existing tests changed. Mixed quiz formats remain a proposal, not a delivered contract/renderer.


## AI introduction replacement and visual work in progress

Owner corrected Lesson 1.1 scope: explain what AI is and where it is used; move
USB training/labels/features out of the opening. The live lesson route now mounts
AIIntroduction with eight bilingual sections: meaning, AI vs robots, pictures,
speech, transport, farming, language creation/recommendation, and limits. It uses
the canonical Player/World clock and the existing real digit recognizer. The old
unreachable Lesson 1.1 JSX has been removed from App.tsx. Old narration assets
are preserved but never mapped to new dialogue IDs. New narration is absent;
caption-only status is explicit. Two consistent reference-like vocals are not
delivered. No video lesson is used. Transport/farming are explanatory workflow
cards at present, not completed physical simulations or trained AI providers.

Browser checks performed: section navigation; handwritten input changed model
answer 3 to 8; Urdu switch retained the selected picture and used Urdu script;
pause control changed to Play; Home navigation. Stage still uses procedural
geometry, not a production model matching the approved character artwork.

Header/profile side strip removed; account placed in header; room table removed
from the background; camera aligned nearer eye level; shared toolbar restyled;
smooth page scrolling respects reduced motion. Desktop typecheck and root ESLint
were rerun after unused-import cleanup. New introduction playback test passed;
Stage 12 tests passed. Production build passed with the existing chunk warning.
Contracts check: 11 schemas and 2 data files. P1-contracts acceptance: 9/9.
P0 acceptance initially hit Windows cp1252 decoding; UTF-8 rerun exposed existing
navigation assertions and an intermediate unused import (subsequently fixed).
Do not claim full acceptance/CI green. Existing tests were not edited.

References inspected: https://bruno-simon.com/ (live-world interaction direction)
and https://brilliant.org/about/ (one idea and direct manipulation). These are
principles, not copied artwork or layouts. Content references are recorded in
introduction.json; driver assistance and crop inspection are bounded examples.

Home cover production: ten original 3D illustrations were generated and rejected
by the owner. Replacement direction is natural documentary photographic imagery,
not cartoon/CGI. Built-in image generation; fictional people, daylight school/lab
settings, realistic objects, no logos, holograms or floating UI. One subject per
chapter: everyday phone AI, collecting picture data, examining examples, checking
model results, sketching network layers, camera vision setup, photographing plant
classes, laptop conversation, digital image creation, and discussing privacy.
Final selected cover paths: apps/desktop/src/assets/chapter-covers/chapter-NN.png.
These are static navigation covers, never the live lesson simulation.
