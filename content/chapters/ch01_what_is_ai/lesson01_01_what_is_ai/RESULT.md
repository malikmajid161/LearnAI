# Lesson 1.1 build result

Status: built for review; owner and independent approval pending
Branch: build/L1.1; dependency PR #11; no automatic merge/finalization

## Delivered

Human-first lesson: 12 live scenes / 69 beats; scheduled 357.43 seconds at 1x,
excluding pauses/practice. Ali observes, asks, learns names/use and examples before
Robo. Added actual handwritten-number reading, next-word suggestions and book
recommendations. Column carries, list totals and demo timers remain computed.
The classroom now has natural light, curtains, furniture depth, chairs and props.
Thought-bubble tails no longer cover eyes; separate actor paths avoid overlap.

Four activity challenges: build a teaching set, repair a wrong name, remove /
restore evidence, then test five unseen objects and improve coverage. Show both
model correctness and learner prediction agreement. The actual 4/5 result can
improve to 5/5 with a varied example. Final completion requires the real 5/5 run.
No chapter unlock; practice state is local to this activity session.

## Models and voice

The USB model compares supplied drawing measurements, not camera pixels. Digit
prototypes were trained on 1257 UCI examples (attribution/license in widget-config).
Held-out references include a genuine error. Text learns word-pair counts from
original classroom sentences. Books use a profile learned from liked examples.
Guided/student controls call the same underlying functions; no fixed predictions.

74 offline English clips plus 3185 actual mouth events were generated together
using Windows System.Speech: David Desktop (teacher/robot), Mark (Ali), Zira
Desktop (narrator), rate 0. Six original mouth poses follow audio current time;
pause/mute rest, speed/replay retain speech timing. This is not a human listening
review. Urdu speech remains pending; Roman Urdu captions work. No runtime TTS.

## Verification

- P0 acceptance: 13 passed, 0 failed.
- Contracts acceptance: 9 passed, 0 failed.
- Player acceptance: 10 passed, 0 failed (60 regression behaviours).
- Local schema/assets check: 12 scenes, 69 beats, 74 clips.
- Workspace typecheck/tests pass; desktop has 20 tests, including all four
  challenges, real 4/5 -> 5/5 scores, three AI demos and speech timing.
- Full-flow test checks actor separation throughout the simulation.
- Browser: clear eyes/no bubble overlap, speaker-specific mouth shapes/rest,
  word context changes suggestion, handwriting samples change actual digit output,
  space/sport history changes the recommended book; full guide reaches scene 12.
- Browser: teaching, wrong-name repair, removal/restoration and 4/5 -> 5/5 tested.
  No console warnings/errors observed in those runs.
- Existing acceptance tests/contracts/demo fixtures unchanged. CI results on PR #13.

## Limits and questions

Owner/native-language review, independent review and i3/4GB Windows 10 run pending.
Progress is in memory; accounts, sync, persistent unlocks and later lessons remain
separate. Demonstrations are small models, not production phone systems or a
human brain model. Digit sample selection is not a general accuracy estimate.

Q: Why can a name change the answer? A: The model uses the names on its examples.
Q: Does matching Robo mean Robo was right? A: No; agreement and correctness differ.
Q: What drives the lips? A: Actual speech-event timings and audio playback position.

App entry refinement: Home -> Chapter 1 overview -> Lesson 1.1 introduction.
Only built content opens; later chapters/lesson 1.2 are coming soon. Leaving
a lesson pauses it. Browser navigation and fresh-root Home were checked.
Desktop 20/20, typecheck, lesson build, lint and lesson schema check pass.

Module separation: Chapter 1 visual and activity code moved under
apps/desktop/src/features/chapter-01 with a developer README; chapter content
has separate visual-learning/activity/quiz/chatbot indexes. Activity strings now
have their own file and shared examples no longer import scene implementation.
Typecheck, 21 desktop tests, lint, schema check and production build pass.
Quiz/chatbot remain reserved, not implemented. Developer structure is not UI.

Home/lesson polish: blue/white light theme, aligned header, language buttons,
classroom preview, chapter icons/cards and three clear intro steps. Removed the
offline badge. Consolidated repeated Home CSS and unused text. Browser checked
Home, chapter navigation, English/Roman Urdu switch and lesson introduction.
21 tests, typecheck, lint, production build and lesson schema check pass.

Owner colour correction: light does not mean pure white. Home and lesson now
use soft blue-grey backgrounds with blue, lavender and mint card surfaces.
Build passes; updated lesson surfaces visually checked in the running app.
