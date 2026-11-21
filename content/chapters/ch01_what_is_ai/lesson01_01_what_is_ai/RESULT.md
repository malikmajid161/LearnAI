# Lesson 1.1 build result

Status: built for review; owner and independent approval pending
Branch: build/L1.1
Dependency: PR #11; no automatic merge

## Delivered

Nine live classroom scenes, split into 44 short beats. Ali observes an unfamiliar
USB, asks, learns its name/use, handles metal/plastic/swivel examples, recognises
new USBs and asks about a mouse. Only then does the teacher introduce Robo.
The original classroom, rigged cast, hand attachments, memory bubble, example
cards, calculated column carries, pencil motion and 100-number sheet are live.
Scheduled guide is about 192.45 seconds at 1x; pauses/practice add time.

The simplified practice is picture -> guess -> Ask Robo -> show one named example
-> ask again. No graph, feature sliders, distance or label-edit form is shown.
Metal and plastic USBs have different shapes, finishes and material captions.

Predictions use an actual nearest-example reducer with a rejection radius.
Guided and student actions share that reducer. Source inputs are supplied drawing
measurements, not camera pixels or object-name answer keys. Arithmetic is real;
comparative character timings are illustrative and explicitly labelled.

## Voice

49 bundled MP3 cues/reactions generated offline through Windows System.Speech:
Microsoft David Desktop (teacher/robot), Microsoft Mark (Ali), Microsoft Zira
Desktop (narrator), default speech rate. All clips decoded and were non-silent;
minimum full-clip PCM RMS 1722.2. Playing status was observed in the browser.
This is not a listening/voice-quality review. Urdu audio remains pending at the
owner's direction; Roman Urdu captions work. No runtime speech service request.

## Verification

- P0-02: 13 passed, 0 failed.
- P1-contracts-01: 9 passed, 0 failed.
- P1-player-01: 10 passed, 0 failed (60 acceptance behaviours).
- Local scene/strings/audio references: 9 scenes, 44 beats, 49 clips checked.
- Typecheck, lint and production lesson build passed.
- Model cases match scikit-learn 1.9.1 nearest-neighbour labels/distances.
- Complete player/model/stage flow and altered evidence tested; module suites
  include audio failure isolation, pause/rate/snapshot and arithmetic cases.
- Browser: guided flow completed at 2x; English/Roman Urdu, pause/repeat checked.
  Both material variants return USB. Mouse changes Unknown -> Mouse after teaching.
- Existing acceptance files, contracts and demo fixtures unchanged.
- Remote CI status is available in PR #13 checks and Builder comments.

## Limits and review questions

Owner/native-language review, independent review and i3/4GB Windows 10 run remain
pending. Progress is in-memory; accounts, sync/unlocks and later lessons are not
implemented. No claim of finalization, human cognition measurement or camera AI.

Q: What changes the answer? A: The actual input measurements and labelled evidence.
Q: Is fast addition AI? A: No; ordinary arithmetic is shown separately.
Q: Is the comparison a human brain model? A: No; it is an explicitly limited analogy.
