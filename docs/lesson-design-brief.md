# Lesson design brief

The one page every lesson is built from. If a lesson breaks a rule here, it is sent back; the same rules are enforced by `tests/acceptance/content-quality/`.

## 1. Shape of one lesson

| Part | Target | Must have |
|---|---|---|
| **Guided story** | ~8 minutes | Teacher + Ali + Robo act out the idea on the stage. Narration in the student's voice. Every AI result is live from the real model. |
| **Activity: Low** | ~3 minutes | Everything is guided. Student taps through 3-4 prompts to see the idea work. One concept. |
| **Activity: Medium** | ~3 minutes | Student does the task with hints and a check. One parameter the student changes; the simulation responds in real time. |
| **Activity: Hard** | ~3 minutes | Student does it alone, with a "what if?" twist. No hints. |
| **Lesson quiz** | ~3-4 minutes | 8 interactive questions. One answer per question. |

**Total per lesson: 17-21 minutes.** A lesson that only narrates for 15-20 minutes is rejected: students stop watching after 10.

## 2. One concept per lesson

A lesson introduces **one** idea (plus what it builds on). If a second idea slips in, it belongs in the next lesson. Lesson 1.1 is "AI learns from examples", not "AI does classification, digits, next-word, book recommendation and arithmetic all at once".

## 3. Narration rules

- Grade 9-10 English. Short sentences. Average sentence 10-15 words. Hard limit 25 words per sentence.
- Every beat's caption is **one sentence**, under 20 words.
- Developer or testing words never reach the student: `provider`, `pending`, `held-out`, `denominator`, `schematic`, `must not invent`, `replay`, `guided scene`, `activity provider`, `independent activity provider`, `the practical quiz asks you to organise that workflow`. The content quality test rejects these.
- Numbers are spoken as words ("eight out of ten"), never as code ("0.8" in audio).
- A beat's narration never states a computed number. Numbers appear in the caption as `{{score:percent}}` so the player fills them from the real model.

## 4. Voice

- English voice: natural computer voice (not robotic). Ships as MP3 files in `audio/en/`.
- Urdu: deferred until the voice model is picked (D3). Until then every lesson ships English voice + Roman Urdu captions.
- The app shows a small line saying the voice is computer-generated. Target is *natural*, not *undetectable*.

## 5. Simulation rules (the heart of the product)

- Every simulation exposes **named parameters** with a min, max and step.
- When the student changes a parameter, the output changes at the next frame from the **same function** the guided demo used. No pre-recorded answers.
- Every simulation ships with at least 3 **parameter test cases**: `{inputs} -> {expected output}`. The content quality test runs the simulation code against them. A lesson whose simulation does not update on parameter change does not ship.
- Guided and student paths call the **same** function. Different code paths are forbidden (AGENTS.md rule 3).

## 6. Quiz

- 8 questions per lesson quiz. **Zero** plain multiple-choice. Types:
  - `pair_match` — jodi milana (concept to example)
  - `drag_sort` — sahi tarteeb lagana (steps in order)
  - `drag_fill` — khali jagah mein lafz drag karo
  - `tap_region` — picture par sahi hissa tap karo
  - `slider_predict` — slider move karke sahi natija laao (uses the real simulation)
  - `card_sort` — cards ko do ya teen bins mein daalo
- Each lesson's SPEC picks which types fit its content (not a fixed mix).
- Every wrong answer shows an explanation.
- Chapter quiz: 20 questions, same types, 70% to unlock.

## 7. Visual style

- One accent colour per chapter (not everything lavender). See the style guide in section 10.
- Stage fills the first screen on 1366x768. Header is ≤64 px. No scrolling to see the characters.
- Characters are bigger, with simple proportions (not stick figures).
- Icons: one family, filled, consistent weight.
- Each chapter's accent colour is set in `contracts/style.json` (new file, additive).

## 8. Pacing control

The student can pause, rewind one beat, repeat, change speed (0.5, 1, 1.5, 2) and switch language at any time without losing progress.

## 9. What a lesson must deliver

Every lesson folder ships:
- `SPEC.md` with the beat table, parameter list, activity levels and quiz blueprint
- `scene.json` (the guided story)
- `activity-low.json`, `activity-medium.json`, `activity-hard.json`
- `quiz.json` (8 questions, matching the blueprint)
- `strings.json` (en + ur-roman)
- `audio/en/*.mp3`
- `simulation.ts` or a declared config for a shared simulation widget
- `parameter-tests.json` (the simulation test cases)

## 10. Chapter palette

| Ch | Accent | Idea |
|---|---|---|
| 1 | warm amber | discovery |
| 2 | teal | data |
| 3 | indigo | learning |
| 4 | green | measuring |
| 5 | purple | networks |
| 6 | cyan | vision |
| 7 | orange | building |
| 8 | pink | language |
| 9 | magenta | generation |
| 10 | slate | responsibility |

Backgrounds stay light but not washed out; the accent appears on titles, active controls and the chapter card. Lavender is removed as the app's dominant colour.
