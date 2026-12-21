# Lesson 1.1: human learning, then everyday AI

Activity owner: Khuzaima
Activity lock: builder:khuzaima
Activity authorization: plans/all-chapters-activity-handoff.md supersedes older activity exclusions and whole-lesson lock interpretations.

Continuation scope: plans/L1.1-completion.spec.md, authorized by the owner's Chapters 1–4 task on 26 November 2026. Existing story/audio remain preserved; complete bilingual visual-learning labels before further lesson work. Whole-lesson finalization still needs provider and independent review.

Status: built for owner/independent review; not finalized
Lock: none
Branch: build/L1.1
Dependency: PR #11; do not merge automatically
Internet at runtime: none

## Owner direction and teaching order

Majid delegated storyboard/scope and implementation to this session. The original
USB brief is preserved in BRIEF.md. His later directions extend the guide to
5-7 minutes, with deeper AI examples, natural classroom/characters, speech-linked
mouths, clear eyes, non-overlapping choreography and a richer activity. These
supersede the earlier single-loop practice and 190-second target.

The 12 scenes run in about 357.43 seconds at 1x, excluding pauses and activities:
1-3: Ali observes an unfamiliar USB, asks its name/use, handles varied examples,
recognises new USBs and asks about a mouse. Complete this human example first.
4-5: Teacher gives Robo named examples; actual recognition and rejection results
select the spoken answer. Unknown is this model's explicit rule, not universal AI.
6: Read handwritten numbers using a small trained image model. Keep a genuine
error visible; the held-out examples are not an estimate of general accuracy.
7: Suggest a next word from learned counts of original classroom sentences.
8: Recommend a book from a preference profile learned from liked examples.
9-11: Compute a small sum, column addition/carries and the same 100-number list.
Timings describe illustrative character pacing, not measured thinking speed.
12: Relate the examples and distinguish fast arithmetic from learning.

People understand more than these small models. Real phone/recommendation
systems are larger; these demonstrations expose a few underlying ideas. Student
controls use the same model functions as guided actions. No private messages,
student images or personal preferences are sent anywhere.

## Four activity challenges

1. Start without examples. Name/show two different USBs and a mouse, then test a
   distinct new USB and mouse. Results and completion come from actual runs.
2. Observe a wrong prediction caused by one wrong training name. Correct that
   name and test again; show computed before/after answers.
3. Test a mouse, take its example away, test again, then restore and retest it.
4. Predict/test five unseen objects. Distinguish model correctness from the
   learner's prediction agreement. First coverage can be 4/5; another varied
   example improves it to 5/5. Completion requires the actual 5/5 run, not a fake
   score. Earlier results remain visible; edited evidence requires fresh tests.

Use everyday words, visual cards, contextual name editing and clear goals. No
unexplained numeric feature form. Practice does not unlock a chapter; its results
are local to the current activity session.

## Stage, assets and speech

Live state-driven SVG, never a video. Original classroom with natural light,
curtains, wooden furniture, chairs, books, papers and rigged cast. Props follow
hands. Memory bubble/dots stay beside the head; separate standing/walking spots
prevent face/body overlap. Metal and plastic USB bodies visibly differ.

74 English MP3 cues/reactions ship locally, using installed Windows voices.
Capture viseme events during the exact WAV generation encoded into each MP3.
Six original mouth poses use actual audio playback position, including pause,
speed, mute and replay. A human listening review is still pending. Urdu speech
is pending at Majid's direction; Roman Urdu captions remain available.

## Computation, ownership and scope

The recognizer receives supplied drawing measurements and training names, not
test filenames or answer keys. Digit prototypes are trained on 1257 attributed
UCI examples; reference outputs use a held-out split. Text uses word-pair counts;
books use a learned tag profile. Actual arrays determine all sums and counters.

Scoped paths: this lesson's content/assets/reports; apps/desktop shell, activity,
audio and authoring scripts; packages/stage; packages/widgets/sim; optional player
ports; related package files, dev jobs/CI, lesson-status and decision/error logs.
Majid's existing both-sides direction applies; Khuzaima approval debt remains.
Existing acceptance tests, contracts, demo fixtures and AGENTS.md are unchanged.
Runtime dependencies retain existing exact React/Vite pins. Optional digit
regeneration uses installed scikit-learn; no model/speech runtime service is added.

## Verification commands

- python apps/desktop/scripts/check_lesson.py
- python tools/dev.py lint
- python tools/dev.py typecheck
- python tools/dev.py test
- python tools/dev.py lesson-build
- python tests/acceptance/P0-02/check_p0_02.py
- python tests/acceptance/P1-contracts-01/check_p1_contracts_01.py
- python tests/acceptance/P1-player-01/check_p1_player_01.py
- python tools/dev.py lesson (development, port 4330)

Check full flow, model references/mutations, real practice scores, actor spacing,
clear eyes, speech timing and demo input changes. Owner/native-language review,
independent review and target i3/4GB Windows 10 run remain pending. Self-authored
checks do not substitute for those reviews.

Voice-status layout refinement: the player accepts an optional narration-status
slot below captions. The shell uses it instead of absolute positioning, so
speaker/language text cannot overlap completion buttons. The end replay action
is labelled Watch again; transport Repeat line retains its single-beat meaning.
Urdu audio is still pending while an actual offline Urdu voice is evaluated.
## App entry flow - owner feedback

Majid requested the app start before Chapter 1, rather than opening the lesson.
The desktop entry now opens Home, with the curriculum chapter cards. Chapter 1
opens an overview, then Lesson 1.1 opens its introduction. Later content is
explicitly coming soon. Hash routes support reload and browser back. Leaving a
lesson pauses narration. No account, saved progress or unlock system is claimed.
This extends the existing apps/desktop scope under the owner's planning delegation.

## Separate module paths

Owner requested separate visual-learning, activity, quiz and chatbot boundaries.
Chapter folders expose separate indexes/reserved data folders; canonical lesson
scene/audio and widget-config paths remain compatible with current contracts.
Desktop visual-learning and activity adapters move into distinct feature folders.
Activity strings move to widget-config/strings.json; language runtime composes
both dictionaries. Shared example data has a neutral file. No new quiz/chatbot
implementation, schema change, or ownership transfer is implied. The boundary
map is docs/module-boundaries.md. Existing feature and full-flow tests must pass.

Owner visual refinement: clean white/blue light shell, aligned navigation,
segmented language buttons, classroom preview in place of the decorative oval,
chapter cards with distinct original line icons, and a compact lesson intro with
three learning steps. Remove the Works offline badge from Home and lesson UI.
Keep developer folder/ownership details out of student screens. Consolidate
repeated Home CSS rules and remove unused Home text while keeping shared assets.

## Owner feedback: speech and transport

Provide bundled Urdu narration for the Roman Urdu captions using the previously
authorized local offline route. Preserve the caption script; record Urdu-script
speech text, pinned model/license/provenance and measured durations separately.
A single pretrained Urdu voice is acceptable for this implementation; native
listening review remains pending. Urdu mouth motion is an actual audio-energy
envelope, not claimed phonetic alignment. No runtime model download/service.
English keeps its existing SAPI events. Do not use English audio for Urdu.

Remove decorative star glyphs requested by the owner. Play/Pause selected/hover
states must retain readable text. Add lesson timeline navigation in both
directions, snapped to narration parts. Player seek rebuilds stage/model state
from the initial snapshot through the same scripted actions without emitting
completion events for skipped material. It preserves pause/speed. This is
within-lesson navigation, not a chapter unlock or quiz pass. Existing Next and
completion semantics remain unchanged. Optional StagePort.advance supports
clock reconstruction; existing ports remain compatible. Test reconstruction,
no skipped awards, pause preservation, language audio isolation and durations.

Lesson notes owner refinement: six bilingual revision sections with real examples,
inputs/results/reasons and limits: Ali/USB, Robo names, handwriting errors, word
suggestions, books by interest and arithmetic versus learning. Reviewer status
is recorded in developer reports, not shown as student revision material.
Owner rejected the single offline Urdu voice as halting/unnatural; replacement
needs distinct smooth teacher/student/Robo voices. Current clips are provisional.

## Owner branding and launch animation

Use the owner's original transparent wordmark and symbol PNGs as local assets.
Both Home and lesson headers use the wordmark; the symbol is also the favicon.
On document launch, show a viewport-filling branded intro with symbol/name reveal
and a subtle expanding halo, then enter the existing route after 2.6 seconds.
No browser fullscreen permission, audio autoplay or fake download progress.
Skip intro and Escape bypass it. Reduced-motion preference uses a brief static
intro. It runs once per page launch, not on chapter/lesson navigation. Preserve
original source PNGs; do not regenerate the owner's logo or add star decorations.
Scope: desktop branding/assets, app entry and tests; Urdu download stays stopped.

Latest owner directions supersede the earlier skip option: no Skip intro button
or Escape shortcut. Automatically enter after the short intro; reduced-motion
preference still avoids the animated delay. Preserve exact Home heading wording
Your first step into AI., with two deliberate typographic lines. Lesson subtitle:
Explore how people learn—and how AI uses examples. Shared theme tokens set
purple primary actions, dark neutral text, teal status highlights and one pale
lavender surface family; no alternating blue/lavender/mint chapter cards.

Owner requested a more natural classroom. A local original illustrated room
background adds daylight, courtyard, believable textures, furniture perspective
and shadows. Stage accepts optional backgroundUrl; defaults remain compatible.
Actors, demonstration table, props and model-driven board content remain live.
Existing flat room/desks are omitted when this background is supplied, not layered
under duplicate furniture. Chapter 1 card uses a sourced Canva free robot graphic
with attribution; remaining chapter pictograms remain original SVGs. Initial browser check reported Free; the owner later connected a paid account.
Premium entitlements are not independently verified; do not make purchases.
