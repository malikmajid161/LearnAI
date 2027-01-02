# Student voice controls and questions

Owner request for the Planner and implementing Builder. Please acknowledge in the PR thread, implement on a separate branch from current main, and report the implementation PR, verification and gaps here. This is a handoff, not an implementation claim.

## Scope

The learner first hears an explanation and sees a demonstration. Make play, pause, repeat this part, next and previous accessible by voice. Let the learner dictate a question and review or edit it before submitting. Support English and Urdu, including common mixed phrases. Keep touch, keyboard and typed prompts available.

## Coordination

Use app/src/features/lesson-voice/ for the standalone React component and its tests. Export LessonVoice with language (en or ur), onCommand (play, pause, repeat, next, previous) and onPrompt (editable text). Coordinate before changing shared files. The local Builder is editing both lesson players, the study toolbar, course navigation, narration and simulations. Leave those files and student progress untouched. The local Builder will wire the callbacks after review.

## Acceptance

- Explicit push to talk with a visible listening state, cancellation, stop on navigation, and no background recording. Use local recognition only. Never log, save or upload child audio or prompts.
- Explain unsupported devices and denied microphone access in both languages. Keep full keyboard functionality.
- Keep commands scoped to the lesson. Never grade, submit answers, bypass gates or issue instructions to other apps.
- Test English and Urdu command recognition, ambiguity, speech versus dictation, denied permission, stop and cleanup. Record which browser and desktop checks actually ran. Do not use a real microphone without the operator opting in.
