# Split by module in every chapter

Date: 2026-11-21
Status: unconfirmed
Proposed by: Majid (stated), recorded by the Planner
Confirmed by: (blank until Khuzaima has read it)
Open question id: D5, D19

## Decision

Chapters are not split between the members. Both work on every chapter and every lesson, each on his own modules. Each lesson has a scene part (Majid: scene, narration, audio, assets, quiz questions) and an activity part (Khuzaima: widgets and activity logic). Chapter folders: `quiz/` is Majid's, `activity/` and `chatbot/` are Khuzaima's. This replaces the 14/13 lesson split.

## Why

Both members then work on the same lesson at the same time, push and test every day, and each explains his own modules at the viva.

## Alternatives considered

- Split by chapter (the earlier 14/13 plan): rejected by Majid.
- Alternate lessons within a chapter: rejected by Majid in favour of splitting by module.

## Consequences

- A lesson folder has two owners, so each part has its own status row, lock, branch, result file and pull request. `AGENTS.md` sections 4, 4B, 5, 7 and 8 say how.
- The two parts meet at an interface written in the lesson spec. A stub of the other part is used while building; a lesson built on a stub cannot be finalized.
- More integration work than the chapter split: both owners must test every lesson together.
- Khuzaima must confirm the split of the activity part, the chapter `chatbot/` and `activity/` folders.

## Tell the supervisor? no
