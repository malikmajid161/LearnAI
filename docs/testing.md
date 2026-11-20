# Testing and quality

Nothing is "done" because it was written. It is done when it was tested, the evidence is recorded, and the owner finalized it.

## 1. Test levels

| Level | Who writes | Who runs | When |
|---|---|---|---|
| Acceptance tests | Planner (before the build) | Builder, CI | Every task. The Builder may not edit them |
| Unit tests | Builder (inside its own path) | Builder, CI | Every task |
| Contract validation | CI | CI | Every pull request: every scene file and quiz bank against its schema, string completeness, concept map |
| Manual test | Both owners (each also plays the other's part) | Both owners | After both parts are `built`, in Urdu and English |
| Independent AI test | A fresh AI session that did not build it | That session | After the manual test |
| Peer play | The other member plays the lesson | The other member | Before finalizing `[PROPOSED]` |

A task is not done until the new acceptance tests pass, the module's full suite passes and contract validation passes.

## 2. Acceptance tests

- The Planner writes them from the spec, **before** any code exists, so tests cannot be bent to fit the code.
- If a test looks wrong, the Builder files a `Test dispute` in his result file. The Planner or the owner rules on it.
- Every lesson has acceptance tests for these things at least: the scene file validates; every string id has `ur` and `en`; every concept is in the concept map; the activity returns a result in the widget contract; the real model's output is used and matches a reference; the quiz scores and shows an explanation for each wrong answer.

## 3. Manual test checklist (for a lesson)

The owner runs it in **both** languages and ticks each line in `TEST.md`.

1. The lesson plays from the start with no click except Start.
2. Narration, captions and the characters' actions match, beat by beat.
3. Pause, resume, back one beat, speed and language switch all work without losing the place.
4. Every prediction, experiment and activity works. A changed input gives a different, correct result.
5. A wrong action gives a clear explanation and another try.
6. The quiz scores correctly. Below 70% it does not unlock. At or above 70% it does. Every wrong answer shows its explanation.
7. Urdu is right-to-left, readable, and correct. English reads well. The stage is not mirrored.
8. No hardcoded text, no console errors or warnings.
9. It works with the internet off. A lesson marked `required` for the internet shows a clear message when offline.
10. It stays smooth on the lab machine profile (Intel i3, 4 GB RAM). Note the machine and the frame behaviour you saw.
11. Progress is recorded: the student dashboard shows the lesson and the teacher dashboard shows the result.
12. Progress made offline reaches the server after sync, with nothing lost and nothing duplicated.

## 4. Independent AI test

A fresh AI session, with no memory of the build, is given: the spec, the diff, the acceptance tests and the checklist. It:
- compares the build with the spec, line by line, and lists anything missing or extra;
- runs the commands and reports the real output;
- reviews the strings (both languages), the concept links and the quiz;
- reports problems as a list with severity.

It must not edit code. Problems go back to the Builder. The record goes in `TEST.md`. This catches what the Builder and the owner stopped seeing.

## 5. Finalize

The owner finalizes only when:
- the acceptance tests and the module suite pass;
- the manual test is fully ticked, in both languages;
- the independent AI test has no open problem;
- the owner can explain every line;
- the pull request is approved.

Then `Status: finalized` and `Lock: finalized`, and the pull request is merged.

## 6. Performance and environment

- Target machine: Intel i3, 4 GB RAM, no GPU, Windows 10, offline. This is a real constraint, not a preference.
- Until a lab-class PC is available, record what the test machine was. A result on a stronger machine is noted as such and not claimed for the lab.
- Training is limited to small models and few epochs (decision D2).

## 7. Commands

One command per job, the same for humans and AI: `make test-<module>`, `make test-contracts`, `make lint`, `make slice`. Today only `make lint` (a layout check, `tools/check_layout.py`) is real and CI runs it; the test targets print "not set up yet" and fail until task P0-02 builds them. Until then every spec lists the exact commands, and Builders use only those.

## 8. Honesty rule

Never write that something was tested, run or verified unless it was, with the real output in the record. "Should work" is not a test result.
