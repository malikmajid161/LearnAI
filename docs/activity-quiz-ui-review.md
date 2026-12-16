# Activity and quiz alignment — 17 December 2026

Builder: Majid's Codex. Owner requested consistent Activity/Quiz presentation and an
activity directly related to Lesson 1.1, What is AI. No publication performed.

## Final lesson 1.1 activity

The training-example editor and face scanner are both removed from the 1.1 route.
The activity now has three easy guided screens:

1. Identify AI as software rather than a person.
2. Identify the particular job in a speech-to-words example.
3. Choose to check an AI answer with a trusted source.

Each screen has one short question and two large direct-answer buttons. A click
immediately gives feedback. Wrong answers receive a plain-language hint and can be
changed freely. The next step appears after a correct answer and is scrolled into
view. The previous two-click card-placement mechanism was removed after the owner
reported it was difficult and unreliable.

Completion uses the existing `activity.1` progress key only after all three steps
pass. Existing records are retained. Nothing was moved into Lesson 3.1; its existing
training activity remains.

## Shared presentation

- Same content width, margins, heading component, card borders and button sizing.
- Quiz introduction separates the four task formats from start/warning controls.
- Active quiz groups task navigation, progress, question and submission actions;
  focus warnings remain visible alongside the task on desktop.
- Activity routes have consistent return-to-learning and lesson-quiz navigation.
- Urdu counters use bidirectional isolation; Urdu text has additional line spacing.
- Dark-theme labels and icons have lighter foreground colors. Keyboard focus is visible.
- All matching/classification/numeric/short-answer scoring and the three-warning
  quiz submission policy remain in place.

## Content mapping inspected

| Lesson | Activity topic |
| --- | --- |
| 1.1 | AI meaning, kinds of task, fallibility and human checking |
| 1.2 | Rule-based and AI jobs at the library desks |
| 1.3 | Viewing history and recommendations |
| 2.0 | Record visitor counts and check a prediction |
| 2.1 | Types of information and choosing evidence |
| 2.2 | Labels, fields and dataset workflow |
| 2.3 | Quality faults, evidence and fair comparison |
| 3.1 | Learning from labelled ball examples |
| 3.2 | Training/testing split |
| 3.3 | Grouping books without supplied labels |
| 4.1 | Measuring fruit-classification accuracy |
| 4.2 | Comparing actual/predicted labels and error types |
| 4.3 | Watering-model fit and validation errors |

Only 1.1's activity content was replaced in this follow-up; the other activities
retain their existing logic and receive shared presentation changes.

## Evidence and limits

- Desktop typecheck and production build passed. Existing large-chunk warning remains.
- Route render checks: 49 routes in English and 49 in Urdu.
- Mounted UI test completes all three new 1.1 steps, checks wrong-answer recovery and restart,
  verifies neither old lab is rendered, and verifies progress is not saved early.
- Mounted quiz tests cover all 13 lessons and third-warning submission/restoration.
- Native Chrome review: shared quiz introduction in English, Urdu and dark mode;
  corrected 1.1 easy guided activity, including wrong-answer feedback and correction. Earlier interim object
  and scanner designs were superseded by the owner's explicit topic correction.
- No real student quiz was started or submitted during the visual review.
- This is an implementation review, not a formal usability study or a claim that
  every account page and every activity state was visually tested.

The preview server was restarted after it cached a missing newly created stylesheet.
The final implementation uses the shared application stylesheet for the concept activity.

Latest easy-flow validation: desktop typecheck, 49 English/49 Urdu route renders, mounted wrong-answer/retry/full-completion/restart tests, and production build to %TEMP%/learnai-easy-activity-build passed. Native preview verified an incorrect choice, correction, and transition to step two.
