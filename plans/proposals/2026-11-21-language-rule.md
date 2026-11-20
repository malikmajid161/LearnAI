# Proposal: language rule (voice, captions, labels)

Status: proposed (needs approval from both members; `AGENTS.md` is a contract, so the Planner does not edit it)
Decision: `decisions/2026-11-21-language-voice-captions-labels.md`

## Edits to `AGENTS.md`

1. Rule 6 "Bilingual": replace with: "Every spoken and caption string is a keyed id with `ur` and `en`. `ur` holds Roman Urdu (left to right). Labels, buttons and widget text are English only. No hardcoded text. There is no right-to-left layout."
2. Section "Narration, captions, language": add that captions follow the audio language (Roman Urdu or English), that labels are always English, and that an optional `voice` script (Urdu script, never shown) may sit beside the audio files if the voice engine needs it (D3).
3. Last section, the line "Visible lesson text is Urdu (Urdu script) and English": replace with "Captions are Roman Urdu and English; labels are English; always keyed strings."

## Edits to docs

- `docs/interaction-design.md`: remove "The stage is never mirrored in right-to-left mode..." and the "Urdu is shown in Urdu script, right-to-left... Nastaliq" line; state the new rule.
- `docs/roadmap.md`: remove "RTL" from the player line.
- `docs/open-questions.md`: D11 becomes "who reviews Roman Urdu text and the spelling list"; D20 note to the supervisor adds the language wording.

## Also in this proposal

- Quiz banks and widget strings are `en` only (the `ur` requirement in section 5.3 and 5.8 applies to narration, captions and reactions only).
- Chatbot replies follow the language of the question; the chatbot is scoped to the current lesson.
