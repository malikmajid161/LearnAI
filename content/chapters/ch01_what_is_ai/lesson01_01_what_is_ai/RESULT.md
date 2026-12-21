# Lesson 1.1 build result

Status: built for review; not finalized. Urdu voice replacement pending.
Branch: build/L1.1; dependency PR #11. No automatic merge.

## Delivered

12 live scenes / 69 beats; English guide about 357 seconds at 1x, excluding
pauses/practice. Human learning comes before Robo. Actual handwriting reading,
word suggestions, book recommendations and computed arithmetic are included.
Natural classroom, clear eyes and separated actor paths remain in place.

Four challenges use real recognition: create examples, repair a wrong name,
remove/restore evidence, then improve actual five-object coverage from 4/5 to
5/5. Model correctness and learner prediction agreement are distinct.

Home -> Chapter 1 overview -> lesson. Later content is explicitly coming soon.
Chapter visual/activity code and activity strings have separate owner paths.
Developer maps are not rendered in student UI. Light tinted surfaces, aligned
navigation/cards, readable Play/Pause and no decorative star glyphs.

Timeline jumps between narration parts in either direction, reconstructing
stage/model state without awarding skipped completion. Pause is preserved.
Changing a demo input pauses the story, shows actual Before/Now outputs, and
Back to the story restores the guided input. Book input is Space versus Sports.
Revision notes have six bilingual sections with concrete examples and limits.

## Audio

74 offline English clips retain 3185 captured SAPI mouth events. Playback follows
actual audio position, pause, speed and mute. There is no runtime synthesis.
74 provisional Urdu clips now play with Roman Urdu captions and independent
durations/hashes. Their mouths follow measured audio energy, not phonetic events.
The owner rejected this voice as halting; it is labelled preview, not accepted.
Microsoft Asad/Salman review samples were also rejected. Their full replacement
batch was stopped before replacing any lesson files; unused authoring code removed.
Teacher must stay male, with distinct student/Robo voices. Google Chirp 3 HD Urdu
male catalog previews were found; generating lesson copy needs unconfigured
Google Cloud access. No final voice quality or native listening approval claimed.

## Verification

- Desktop: 26 tests pass, including full guided flow and all four challenges.
- New tests cover seek/reconstruction without skipped awards, audio-language
  isolation/durations and demo pause/compare/restore.
- Player acceptance: 10/10 pass (existing acceptance files unchanged).
- Typecheck, lint, lesson schema/assets and production build pass.
- Assets validator checks 74 English + 74 Urdu files, hashes and timing data.
- Browser: Urdu playback indicator active; captions/status switch correctly;
  paused seek to scene 12 and back works; Play/Pause text remains white on blue.
- Browser: expanded notes show all six worked explanations.
- Earlier P0 13/13 and contracts 9/9 passed; not rerun for this refinement.

## Limits and review

Owner/native listening, independent review and target i3/4GB Windows 10 run remain
pending. Progress stays in memory. Quiz/chatbot feature folders are boundaries,
not finished implementations. The app has not been finalized or merged.

Q: Does skipping earn completion? No; seek rebuilds state without skipped events.
Q: Why can Robo be wrong? Its answer depends on limited examples and measurements.
Q: Is Urdu approved? No; playback works, but the owner rejected its voice quality.

Branding refinement: original owner logos, automatic 2.6-second full-screen
intro without Skip, reduced-motion fast path and favicon. Shared purple/teal
contrast theme, exact Home heading and compact lesson breadcrumbs/layout.
Natural illustrated classroom background is local; cast, props and board remain
live. Chapter 1 uses an attributed Canva free robot; other icons remain SVG.
Startup tests, stage 3 tests, typecheck/lint/build and schema checks pass.
Browser verified intro -> Home, navigation, new room and lesson pause.
