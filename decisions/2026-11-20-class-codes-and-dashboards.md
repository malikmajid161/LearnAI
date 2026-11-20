# Class join codes, student codes, teacher and student dashboards

Date: 2026-11-20
Status: unconfirmed
Proposed by: Majid (class join code and both dashboards), Planner (student code detail)
Confirmed by: (both members pending)
Open question id: D9, D14, D15, D16

## Decision

- The teacher sets a **class join code** for each class. Students join a class with it.
- Each student gets a personal **student code** at joining, to return later. `[PROPOSED]`
- A **teacher code** opens the teacher dashboard.
- There is a **teacher dashboard** and a **student dashboard**. Details in `docs/access-and-dashboards.md`.

## Why

Students must be grouped by class and progress must be tracked per student. The teacher needs to see class results and unlock chapters. Codes avoid email and passwords for minors.

## Alternatives considered

- Class code plus choosing your name from the roster. Cheaper, but a classmate could open someone else's progress.
- Email accounts. Rejected for minors and offline use.

## Consequences

- Outside the submitted proposal. The supervisor must be told.
- Where student progress is stored across many lab PCs is still open (D15) and is the biggest architectural question.

## Tell the supervisor? yes
