# Lesson spec template

Copy to `content/chapters/<chapter>/<lesson>/SPEC.md`. Written by the Planner. The owner must approve before anything is built. Delete the guidance notes in italics when filling it in.

```
# Lesson <x.y>: <title>

Status: spec-draft | spec-approved
Owners: scene part Majid, activity part Khuzaima
Lock: planner
Task ids: L<x.y>-scene, L<x.y>-activity
Branches: build/L<x.y>-scene, build/L<x.y>-activity
Internet use: none | optional | required (and what for)

## 1. Goal
One sentence: after this lesson the student can ... (observable).

## 2. Concepts
Introduces: <concept ids from contracts/concepts.json>
Builds on: <concept ids, each introduced in an earlier lesson>
Common misconceptions to fix: <list>

## 3. The question (step 1: Problem)
The real-world situation and the one question the lesson answers.

## 4. Beat table (the timeline)
| Beat | Step | Narration (en / ur string id) | Characters do | Stage shows | Student does | Computed by |
|---|---|---|---|---|---|---|
| x.y.1 | Problem | | | | | |
(Every row: the visible action, and where the result comes from. A result must name the real model or function that computes it.)

## 5. Interaction plan
- Predictions (before a result): 
- Experiments ("what if?"):
- Independent activity:
- Hint points for the chatbot:
- Reactions (what the narration says for each outcome):

## 6. Widgets and the interface between the two parts
The interface is approved by both owners before either part is built: widget name, props, result shape, and the outcome ids the scene reacts to. Each part is built against a stub of the other.

| Widget | New / reuse | Lives in | Props | Result shape |
|---|---|---|---|---|

## 7. Real computation
What model or function runs, on what data, with what seed, and the reference it is compared with in tests.

## 8. Quiz
Lesson quiz questions: stem, options, correct answer, explanation for wrong answers, concepts, level.

## 9. Strings
Where `strings.json` ids come from; any glossary terms (English / Urdu) this lesson introduces.

## 10. Assets
Characters and moves used, backgrounds, props, audio files needed.

## 11. Files to create (paths)

## 12. Acceptance tests
Names and one line each. Committed to tests/acceptance/ by the Planner before the build.

## 13. Commands (exact)
The commands the Builder runs, in order. No others.

## 14. Out of scope

## 15. Questions for the owner
Anything the Planner could not decide alone. The owner answers before approving.

## 16. Committee questions to prepare
```
