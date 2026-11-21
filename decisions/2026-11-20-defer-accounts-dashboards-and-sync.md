# Defer accounts, dashboards, sync and the server

Date: 2026-11-20
Status: unconfirmed
Proposed by: Majid (stated in chat: for now plan the chapters; dashboards and the rest will be set later)
Confirmed by: (Khuzaima pending)
Open question id: D9, D14, D21, D22, D24

## Decision

Plan and build the learning path first: chapters, lessons, activities, quizzes and hints, with a **local progress stub**. Accounts, the teacher and student dashboards, sync and the server are designed and built later in **Phase S**.

## Why

The chapters and lessons are the core of the product and carry the biggest risk (player, characters, interaction). The access and server design still has open questions and should not block them.

## Alternatives considered

- Build everything in parallel. Rejected: it spreads two people over too many unsettled decisions.

## Consequences

- Progress stays behind one interface, so the local stub can be replaced by the real one without rewriting the lessons.
- `docs/access-and-dashboards.md` is kept as the recorded direction and marked deferred.
- Slice 1 no longer needs login or a teacher view: it is "play Lesson 1.1, pass the quiz at 70%, Chapter 2 unlocks locally".
- Decisions D9, D14, D21, D22 and D24 wait until Phase S.

## Tell the supervisor? no
