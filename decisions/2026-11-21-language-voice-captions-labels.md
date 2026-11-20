# Language: voice in Urdu or English, captions in Roman Urdu or English, labels in English

Date: 2026-11-21
Status: unconfirmed
Proposed by: Majid (stated), recorded by the Planner
Confirmed by: (blank until Khuzaima has read it)
Open question id: D3, D11, D20

## Decision

- **Voice:** the student chooses Urdu or English.
- **Captions** follow the voice: Roman Urdu for Urdu voice, English for English voice.
- **Labels, buttons and widget text:** English only, the same in both modes. Widget strings (Khuzaima) are English only.
- **Quiz text, explanations and chatbot replies** follow the language switch (Roman Urdu or English). This part is the Planner's assumption; Majid has not yet confirmed it.
- No Urdu script on screen, so no right-to-left layout.

## Why

The submitted proposal says "available in Urdu and English" and "voice narration". It does not say which script, and it does not mention Roman Urdu. Roman Urdu captions keep the captions matching the voice, remove the RTL and Urdu-font work, and match how students already type Urdu.

## Alternatives considered

Urdu script on screen (needs RTL, a bundled Nastaliq font and Urdu text review for every string); English-only captions with Urdu voice (caption and voice would not match).

## Consequences

- Needs a short Roman Urdu spelling list in `content/` (reviewed by the D11 reviewer), or spelling will differ between lessons.
- If the voice is made by text-to-speech (D3), the engine may need an Urdu-script voice script as a separate file that is never shown. A recorded voice can read the Roman Urdu text.
- `AGENTS.md` and some docs say Urdu script and RTL today. The edits are listed in `plans/proposals/2026-11-21-language-rule.md` and need both members' approval.
- Not a contradiction of the proposal text, but it narrows what "Urdu" means. Tell the supervisor.

## Tell the supervisor? yes, one line (D20): the accepted proposal says "Urdu and English" without naming the script.
