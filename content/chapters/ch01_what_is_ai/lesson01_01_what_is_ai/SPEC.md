# Lesson 1.1: What is AI?

Status: owner-directed build; detailed content review pending
Owner direction: Majid requested a proper 10-15 minute lesson, a better classroom,
voice, continuous PR updates, and explicitly delegated storyboard/scope writing
to the Builder instead of the separate Planner on 21 November 2026.
Lock: builder:majid
Task: L1.1 (integrated first lesson, built by Majid for both sides for now)
Branch: build/L1.1
Internet at runtime: none
Prerequisite branch: build/P1-player-01 (PR #11; do not merge it automatically)

## Learning outcome

The student can explain learning from labelled examples, predict a small model's
answer, demonstrate that a wrong label changes it, and show why an unfamiliar
example may be Unknown. This illustrates one common kind of AI, not all of AI.

## Teaching flow and pacing

Target 10-15 minutes at normal pace including student work, not a forced timer:
AI around us -> person learns examples -> teach a small recognizer -> predict
before testing -> inspect nearest example -> introduce/correct a wrong label ->
try unfamiliar colour -> add evidence -> unfamiliar object / Unknown -> teach a
new class -> independent tests -> practice questions -> explain the limits.
Narration is split into short lines with visible character/prop changes. A few
short lines may share an activity; students explicitly continue after reflection.

## Real computation

A nearest-example classifier on normalized shape/colour measurements, Euclidean
distance and a visible rejection radius. Empty/distant evidence returns Unknown.
All guided/student teach, relabel, remove and predict actions use the same model
functions. No prediction or numeric accuracy is stored in scene scripts.
These are provided measurements of illustrated objects, not a camera model.

## Implementation scope

- content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/: storyboard, bilingual
  strings, scene, widget settings, lesson practice questions, voice scripts/audio.
- apps/desktop/: first real lesson shell, real offline AudioPort and review view.
- packages/stage/: original classroom background, teacher/student/robot rigs,
  clock-driven named moves, props, snapshot/restore and StagePort.
- packages/widgets/sim/: recognizer model and teaching/prediction/experiment
  widgets, reusable action path and their unit tests.
- packages/player/: optional widget performAction routing only, preserving every
  existing regression fixture, label and test behaviour; own regression test.
- Dependency files for those modules and package-lock.json; development jobs and
  CI only where required for the new application and module checks.
- docs/lesson-status.md (Majid scene table), this lesson result/test records,
  workflow error reports. Existing acceptance tests, contracts and AGENTS stay
  unchanged. New tests do not substitute for independent review.

## Narration and assets

English and Roman Urdu captions; English controls/activity/quiz. Spoken narration
uses approved brief and self-authored script under Majid's delegation. Bundle
actual audio; no runtime cloud TTS. A provider/language/quota failure is recorded,
never hidden behind a voice toggle that does nothing. Existing demo stays a
separate regression surface. The student lesson has no always-visible debug logs.

## Verification and limits

Retain P0/P1-contracts/P1-player acceptance suites. Add model reference cases,
changing-input tests, worker/action-path checks, deterministic stage tests,
quiz scoring and lesson-content consistency checks. Build and inspect the real
lesson in a browser, including audio start/pause/language/replay and altered data.
Owner/native Urdu review, independent review and target i3/4 GB Windows 10 checks
remain pending. Self-authored tests are not claimed as independent AI acceptance.
