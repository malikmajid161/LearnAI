# App flow

How the whole app runs, from opening it to the final project. Diagrams are Mermaid, so GitHub shows them as pictures. Status `[PROPOSED]`: the owners approve it before screens are built.

**Scope now:** the learning path (home, chapters, lessons, activities, quizzes, hints, final project) with a **local progress stub**. Accounts, the two dashboards, sync and the server are designed later (Phase S, see `access-and-dashboards.md`). Their places in the flow are marked.

## 1. Screens

| Id | Screen | Purpose | When |
|---|---|---|---|
| S1 | Start and language | Choose Urdu or English; remembered | Phase 1 |
| S2 | Home (chapter map) | See the ten chapters: locked, open, passed. Continue button | Phase 1 |
| S3 | Chapter page | Lessons of one chapter with their state; chapter quiz entry | Phase 1 |
| S4 | Lesson player | The live scene: stage, captions, controls, activity panel | Phase 1 |
| S5 | Lesson quiz | Questions at the end of a lesson | Phase 1 |
| S6 | Chapter quiz | The gate to the next chapter | Phase 1 |
| S7 | Feedback | Score, explanations for wrong answers, retry or continue | Phase 1 |
| S8 | Hint panel | Bilingual chatbot: hint first, fuller explanation on request | Phase 4 |
| S9 | Settings | Language, speed, reduce motion, caption size | Phase 1 |
| S10 | AI Tools Guide | What common AI tools do, when to use them, limits | Phase 6 |
| S11 | Final Project Workspace | Build the final project after Chapter 10 | Phase 6 |
| D1 | Register and log in | Class code, own ID and password | Deferred |
| D2 | Student dashboard | Own progress | Deferred |
| D3 | Teacher dashboard | Class results, unlock | Deferred |

## 2. Top-level flow

```mermaid
flowchart TD
  A[Open the app] --> B[S1 Choose language]
  B --> C[S2 Home: chapter map]
  C -->|open chapter| D[S3 Chapter page]
  D -->|open lesson| E[S4 Lesson player]
  E --> F[S5 Lesson quiz]
  F --> G[S7 Feedback]
  G --> H{More lessons in the chapter?}
  H -->|yes| D
  H -->|no| I[S6 Chapter quiz]
  I --> J{Score at least 70 percent?}
  J -->|yes| K[Next chapter unlocked]
  J -->|no| L[S7 Review the explanations, retry]
  K --> C
  L --> D
  C --> M[S10 AI Tools Guide]
  C -->|after Chapter 10| N[S11 Final Project Workspace]
  C -. deferred .-> O[D1 Log in / D2 Student dashboard / D3 Teacher dashboard]
```

Rules:
- Chapter 1 is always open. A student reaches a later chapter only by passing the previous chapter's quiz (70%). Only a teacher can unlock out of order (deferred, Phase S).
- A locked chapter shows a clear message that says what to do next.
- What counts as passing, the retry limit and whether lessons gate lessons: decision D7. The diagram shows the proposed default.

## 3. Lesson player: the states

```mermaid
stateDiagram-v2
  [*] --> Ready
  Ready --> Playing: Start
  Playing --> AwaitingStudent: beat needs the student
  AwaitingStudent --> Computing: student acts
  Computing --> ShowingResult: real model or function answers
  ShowingResult --> Playing: next beat
  Playing --> Paused: Pause
  AwaitingStudent --> Paused: Pause
  Paused --> Playing: Resume
  Playing --> Playing: back one beat or replay beat
  Playing --> Finished: last beat done
  Finished --> [*]: go to lesson quiz
```

What the student can always do: pause, resume, go back one beat, replay a beat, change the speed, switch language, open the hint panel. Switching language never loses the place.

## 4. One beat, step by step

```mermaid
sequenceDiagram
  participant P as Player
  participant S as Stage
  participant W as Widget
  participant M as Real model or function
  participant G as Progress
  P->>S: narration line and character action
  S-->>P: action finished
  P->>W: mount the beat's widget (if any)
  W->>W: student predicts or experiments
  W->>M: compute with the student's input
  M-->>W: real result
  W-->>P: onComplete(result)
  P->>S: reaction chosen by the result
  P->>G: beat_completed
  P->>P: advance to the next beat
```

Two rules are visible here: the student's action changes what the widget computes, never the timeline; and the guided demonstration calls the same function the student's own action calls.

## 5. The lesson in seven steps

| Step | What happens | Student role |
|---|---|---|
| 1 Problem | A situation and one question appear | Watch, listen |
| 2 Guided demonstration | Characters perform the task, narrated | Predict before the result |
| 3 Live result | The real model answers, right or wrong | Compare with the prediction |
| 4 Mistake and improvement | The lesson explains the error and improves it | Follow, answer short prompts |
| 5 Try together | The student repeats the task with guidance | Do it, with hints |
| 6 Independent activity | The student does it alone with a changed input | Experiment, decide |
| 7 Quiz | Lesson quiz | Answer |

Each step is made of beats. How a beat is described is in `architecture.md` (scene file).

## 6. Activity (widget) flow

```mermaid
flowchart TD
  A[Widget mounts with props] --> B[Student acts]
  B --> C[onChange: state updated]
  C --> D{Student finished?}
  D -->|no| B
  D -->|yes| E[onComplete with score, attempts, details]
  E --> F{Result good enough?}
  F -->|yes| G[Player reacts, next beat]
  F -->|no| H[Explain why, offer another try or a hint]
  H --> B
```

A widget never reads player state and never navigates. The player decides what happens next.

## 7. Quiz flow

```mermaid
flowchart TD
  A[Start quiz] --> B[Show a question]
  B --> C[Student answers]
  C --> D{Correct?}
  D -->|yes| E[Mark correct]
  D -->|no| F[Show the explanation]
  E --> G{More questions?}
  F --> G
  G -->|yes| B
  G -->|no| H[Compute the score]
  H --> I{Chapter quiz?}
  I -->|no| J[Show feedback, save the result]
  I -->|yes| K{Score at least 70 percent?}
  K -->|yes| L[Emit chapter_passed: next chapter unlocks]
  K -->|no| M[Show feedback, allow retry per D7]
```

Every wrong answer shows its explanation. A quiz in progress is saved if the app is closed.

## 8. Hint and chatbot flow (Phase 4)

1. The student presses Hint. The chatbot reads `lesson_context` (chapter, lesson, beat, widget state) from the player.
2. It gives a **short hint**. If the student asks for more, it gives a **fuller explanation**.
3. It answers in the language the student is using.
4. It **never reveals the answers of a quiz in progress**.
5. If it cannot help, it says so and points to the lesson beat to replay.

## 9. Progress and unlock (local stub now)

```mermaid
flowchart LR
  P[Player] -->|lesson_started, beat_completed, activity_completed| G[Progress]
  Q[Quiz] -->|quiz_submitted| G
  Q -->|chapter_passed| G
  G -->|chapter_unlocked via sequence| U[(Set of unlocked chapters)]
  T[Teacher, deferred] -.->|chapter_unlocked via teacher| G
```

Progress is the only writer of unlock state. It stores the **set** of unlocked chapters, not one "current chapter". In Phase 1 the store is local to this PC.

## 10. Final Project Workspace flow (Phase 6)

```mermaid
flowchart TD
  A[Chapter 10 passed] --> B[Final Project opens]
  B --> C[Choose a project idea]
  C --> D[Build the dataset]
  D --> E[Train from scratch or fine-tune]
  E --> F[Test with new data]
  F --> G{Good enough?}
  G -->|no| H[Improve data or settings]
  H --> E
  G -->|yes| I[Save and submit]
  I --> J[Assessment per D13]
```

## 11. Edge cases and recovery

| Situation | What the app does |
|---|---|
| App closed mid-lesson | On return, resume at the last completed beat |
| App closed mid-quiz | Resume the same quiz with saved answers |
| Language switched mid-beat | Same beat, new language, captions and audio switch together |
| Audio file missing | Captions continue; a clear note; the lesson does not stop |
| A widget fails | A friendly message and a retry; the rest of the lesson is safe; the error is logged |
| Training fails or is slow | Show the status and a clear message; the student can cancel and keep their data |
| A lesson needs the internet and the PC is offline | A clear message and an offline alternative where the spec gives one |
| Slow machine | Offer reduce-motion; captions never depend on animation speed |
| Student tries a locked chapter | A message that says how to unlock it |
| Power loss | Progress up to the last completed beat or saved quiz answer survives |

## 12. Deferred flows (Phase S)

Register with a class code and choose an ID and password; log in; student dashboard; teacher dashboard (class results, class code, unlock, password reset); offline-first sync to a server. They are specified in `access-and-dashboards.md` and added to this flow when Phase S is planned. Nothing in the learning path above depends on them: the local progress stub is replaced behind the same Progress interface.
