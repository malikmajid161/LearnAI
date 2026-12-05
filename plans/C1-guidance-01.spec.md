# Local lesson guidance

Status: spec-approved by Majid's direct implementation/delegation in chat,
2026-11-24. Lock: builder:majid. Owner and independent review pending.
Branch: build/L1.1; PR #13. Never merge automatically.

## Delegation and scope

Majid explicitly delegates Khuzaima's guidance work for this task. Permanent
module ownership stays Khuzaima's. Record the handoff before either Builder edits
these paths concurrently. Build real reusable functionality, not a demo stub.

Implement curated local retrieval in packages/progress/src/guidance.ts with
unit tests, chapter 1 chatbot knowledge, and an isolated desktop guidance panel.
Use keyed English/Roman Urdu text, hints first and explanations on request.
Show source entry IDs. Unknown/unrelated queries must not generate an answer.
Scope retrieval to the active chapter. Disable engine and UI on quiz routes,
hide previous help on assessment entry, and never index quiz answer banks.
No network, external model, credentials, chat persistence or fabricated AI.
Use package exports and workspace dependency wiring. Do not edit contracts,
AGENTS, acceptance tests, lesson scripts, unlock state or accounts.

Paths: packages/progress guidance source/tests/export, chapter 1 chatbot content,
apps/desktop/features/guidance, AppEntry integration, package manifests/lockfile,
task planning/result and error reports. No new external dependencies.

## Verification

Test English/Roman/Urdu-script query matching, unknown query, chapter isolation,
assessment lock, hint/expanded explanation UI, route change hiding, and escaped
free text. Run affected tests, workspace typecheck, lint, contracts, production
build and existing acceptance. Browser-check actual retrieval and lockout.
Do not claim target hardware, independent review or remote CI without evidence.

## Lesson 1.1 live simulation follow-up

Owner requests lesson-by-lesson work and visible real-time simulation. Add a
read-only evidence plot inside the existing activity: supplied feature coordinates,
teaching labels, selected query, closest-example distance and rejection radius.
Use the exact recognizer predict function on current state. Changes to examples,
labels or selected object immediately update the plot and result. The preview
never records tests, awards completion, or rewrites historical trials. Keep it
expandable so a learner can make a prediction before inspecting the answer.
Paths additionally include existing chapter-01 activity and widget-config strings,
and regression tests. Finish 1.1 before authoring Lesson 1.2.
