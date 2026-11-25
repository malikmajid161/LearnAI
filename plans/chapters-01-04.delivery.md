# Chapters 1–4 delivery contract

Status: implementation authorized by Majid's direct continuation instruction, 26 November 2026.
Owner: Majid. Lock: builder:majid. Branch: build/cleanup-01. Review channel: draft PR #18.

## Scope

Complete Majid's lesson scenes and quizzes in curriculum order: 1.1, 1.2, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 4.1, 4.2, 4.3. Preserve the locked SRDS baseline and existing tests. Never merge or push main. Do not add Khuzaima features. A scene with an unavailable activity provider is not a finalized whole lesson.

## Per-lesson evidence

Before each task re-read AGENTS sections 3, 3A, 4, 4A, 6, 13 and the PR comments. Author a short lesson spec before product changes. Include concepts from the existing concept map, original English and Urdu narration, an everyday example, simple explanation, technical explanation, character actions, required assets, computed demonstrations, practice questions and activity handoff. Content holds data/assets only. Stage coordinates are left-to-right in either interface language.

Run contract validation, all module tests, lint, typecheck, production build and P0/contracts/player acceptance. Keep raw command output in a result evidence file; describe limitations separately. Verify the lesson in English and Urdu in the desktop runtime, including sound, captions, RTL, scoring and explanations. Post one status comment after each verified lesson and a chapter summary after its assessment is verified. A voice gap must name the missing recordings rather than substituting a rejected voice.

## Assessment boundary

Follow the locked SRDS: lesson checks are practice; chapter assessment is English, timed, scored and gates at 70%. Preserve the three scored attempts and later completion policy, concept-based replacement and whole-attempt history. Quiz emits events and never writes unlocks. Progression persistence, teacher grants and storage belong to Khuzaima; report unavailable provider behaviour instead of recreating it in Quiz.

## Open shared interface

PR #18 records that contracts/stubs contains no provider implementation. The Planner suggests scene-only adapters validated against existing schemas, with no invented final widget/outcome identifiers. Until an owner-approved interface is supplied, specify the required data and keep that integration explicitly pending. This does not block scene narration, visual calculations or question-bank authoring.

## Completion evidence

The final report must distinguish scene/quiz delivery, unavailable narration, provider stubs, native installer build, actual native run checks and target-machine checks. Passing web tests is not proof of native playback or Windows 10 i3/4 GB performance.
