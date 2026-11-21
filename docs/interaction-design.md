# Interaction and visual design

Status: the principles are agreed in planning. Items marked `[PROPOSED]` need the owners' approval. The goal: **a lesson should feel like a guided, living simulation, not a slide show and not a video.**

## 1. What the student experiences

Each lesson plays by itself first. A teacher character and a student character act out the idea on a lab stage, with narration in the student's language. The lesson then hands control to the student, who predicts, experiments and finishes an activity. Every AI result on screen comes from real computation.

## 2. The seven steps (see `curriculum.md` for the mapping to the proposal)

1. **Problem:** a relatable situation and one clear question.
2. **Guided demonstration:** the characters perform the task step by step, with narration. The student is asked to predict before the result.
3. **Live result:** the real model answers, including when it is wrong.
4. **Mistake and improvement:** the lesson shows why it was wrong and improves it with the student.
5. **Try together:** the student repeats it with guidance.
6. **Independent activity:** the student does it alone, with changed input ("what if?").
7. **Quiz.**

## 3. Screen layout `[PROPOSED]`

```
+----------------------------------------------------------------+
| Lesson title | progress | language (UR / EN) | menu              |
+--------------------------------------+-------------------------+
|                                      |                         |
|   STAGE                              |   Activity panel        |
|   characters, props, background,     |   (the widget for the   |
|   objects the student can touch      |    current beat)        |
|                                      |                         |
+--------------------------------------+-------------------------+
| Captions (two lines at most)                                    |
| Controls: back one beat | play / pause | next | speed | hint    |
+----------------------------------------------------------------+
```

- The stage is never mirrored in right-to-left mode. The captions, panels and controls are.
- The hint button opens the bilingual chatbot (hint first, fuller explanation on request).
- The student can always pause, repeat the last beat, change the speed and switch language.

## 4. Characters and stage `[PROPOSED]`, decision D17

- **Cast:** a teacher and a student, in a lab setting. The earlier photo characters are replaced by **illustrated, rigged characters** that can really move, because photos cannot be animated to pick things up.
- **Rig:** each character is built from named parts (head, torso, two-segment arms, legs) with joints, driven by the timeline, so art can be swapped later without rewriting the moves.
- **Style (set by Majid, 2026-11-21):** simple, flat 2D characters that carry out their actions on their own, smoothly, one step after another, like small workers following a queue of steps in a puzzle game. The characters are original. No character or art from any existing game, film or book is copied.
- **Eight reusable moves:** idle, listen, walk, reach, pick up, carry, place, react.
- **Task animation:** the guided demonstration shows the characters physically doing the task (for example picking an item, carrying it to a bin, placing it), then the model's real answer appears.
- **Reactions:** the characters and narration react to what the student does and to what the model gets right or wrong (the `reactions` map in the scene file).
- **Style lock:** one consistent flat 2D look for every visual asset, with the palette and outline rules fixed in a style guide written in Phase 1. Until then no final art is made.
- **Photos:** the lab photo may stay as a background only if it passes a performance and style test. It is not required.

## 5. Interaction rules `[PROPOSED]`, target values to test in Lesson 1.1

- Never more than about 25 seconds of narration without something to look at changing or something for the student to do.
- At least one **prediction** before a result is revealed.
- At least two **experiments** where the student changes an input and sees a different result.
- At least one **independent activity** at the end.
- A short lesson: aim for 10-15 minutes in total.
- Every explanation is attached to something visible and touchable. No wall of text. Captions are two lines at most.
- A wrong answer always explains why, and offers another try.

## 6. Language and voice

- Every visible string is a keyed id with `ur` and `en`. Urdu is shown in Urdu script, right-to-left, with a readable Nastaliq-style font bundled locally.
- Narration audio ships with the app (offline). How Urdu audio is made (text-to-speech or a recorded voice) is decision D3. Test several options on one paragraph and listen before choosing.
- The captions always match the audio language. A mismatch (for example Roman Urdu audio under Urdu-script captions) is a defect.
- Language can be switched at any point without losing the place.
- Technical terms keep a consistent Urdu and English pair across all lessons. A glossary is built from Lesson 1.1 onward (decision D11: who reviews Urdu accuracy).

## 6a. Quality bar for "visual and interactive"

A lesson fails this bar if:
- it has a screen that is mostly text;
- an idea is only narrated and never shown or touched;
- the student cannot change anything for a long stretch;
- the characters stand still while the narration describes an action;
- a result on screen could not be reproduced by the real model.

## 7. Accessibility and the lab

- Large readable text, strong contrast, never colour alone to carry meaning.
- Everything works with mouse and keyboard.
- Captions on at all times, so a noisy lab does not break a lesson.
- Reduce-motion option.
- Smooth on an Intel i3 with 4 GB RAM. Measure it; do not assume it.

## 8. Not allowed

- Pre-recorded video lessons.
- A fake AI result in an animation.
- Hardcoded text.
- Content that was not in an approved spec.
