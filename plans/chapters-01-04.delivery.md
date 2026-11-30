# Chapters 1–4 delivery contract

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
