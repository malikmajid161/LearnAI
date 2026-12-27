# Narration voice for the first lessons: any natural-sounding voice (D3, interim)

Date: 2026-11-21
Status: unconfirmed
Proposed by: Planner, from Majid's reply in chat ("use any natural voice")
Confirmed by: (blank until Majid confirms in this pull request)
Open question id: D3

## Decision

For Lesson 1.1 and the other early lessons, the Builder may use any natural-sounding text-to-speech voice, in English and in Urdu. Majid does not require a specific engine or voice.

Conditions that still apply:

1. The voice must really speak Urdu for the `ur` audio. An English voice reading Urdu text, or a voice nobody has listened to, is not accepted. If no tested Urdu voice is found, the `ur` audio is left out, captions run on the timer (AGENTS.md section 3A), and the result file says so.
2. Audio is generated at build time and shipped as files `audio/<lang>/<beat>.mp3`. The app never calls a speech service at run time (offline first, rule 4).
3. Only the lesson's own narration text is sent to a speech service. No student data, ever (rule 7).
4. The result file names the engine and voice used for each language and says who listened to it. Nothing is called "working" that was not played (rule 10).
5. Majid listens to both languages during the manual test. If he dislikes a voice, it is replaced; this decision does not lock the voice in.

## Why

The Builder found no Urdu voice through the public voice list, so it asked. Majid answered that any natural voice is fine, which lets the work continue without a long engine comparison.

## Alternatives considered

- Test three engines on one paragraph first (the original plan for D3). Slower; can still be done later.
- Record a human voice. Best quality, costs time; can replace TTS later.

## Consequences

- D3 stays open as the long-term choice (all 27 lessons). This entry only covers the first lessons.
- Changing a voice later means regenerating audio for the affected beats.

## Tell the supervisor? no
