# Learning presentation polish result

Status: built change, PR #18. Owner: Majid.

The shared character rig now blinks and makes small clock-driven head movements. Walking strides ease in and settle before stopping. Guided teachers enter, pick up a lesson prop, show it and place it back on the side table; Robo watches from its own lane. The teacher appearance uses darker hair and a soft warm jaw shadow. Character/object positions are deterministic and tested within reserved lanes.

English mouth activity now follows 80 ms energy windows measured from all 48 existing narration recordings. Silence/mute/missing audio keeps the mouth at rest. This is speech-activity synchronisation, not phoneme-accurate lip sync. Voice files and approved Urdu assets were preserved.

Learning cards, chapter section navigation, caption speaker labels, explanation cards and experiment panels received consistent spacing, borders, contrast and hierarchy. Shared card styling also covers Chapter 1–2 learning surfaces. No model result, provider feature, contract, existing test or acceptance test was changed.

Verification: stage 5 tests passed; desktop targeted presentation/control/assets tests 21 passed; desktop typecheck, targeted ESLint, Python ruff and production build passed. Build retains its known large-chunk warning. Four static gesture poses were rendered; showing and resting poses were visually inspected. Complete browser/native/hardware verification is not claimed. Prior stale-test disputes remain open.

Question: Does pause freeze character gestures and speech activity? Their state comes from the paused narration/experiment clock. Question: Are the voices new? No; energy metadata is derived from the existing recordings without modifying them.
