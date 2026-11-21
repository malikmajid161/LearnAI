# Lesson lifecycle and lock

Date: 2026-11-20
Status: unconfirmed
Proposed by: Majid (process), Planner (wording)
Confirmed by: (both members pending)
Open question id: none

## Decision

Every lesson goes through: planned, spec-draft, spec-approved, building, built, manual-tested, ai-tested, finalized. It is pushed when built, tested manually and by an independent AI session, then finalized and **locked**. A locked lesson is only reopened through a change request.

Both members have their own Builder. A Builder works only on a lesson whose row in `docs/lesson-status.md` says `Lock: builder:<its member>`.

## Why

Majid asked to build lessons one by one without errors: push after each lesson, test manually and with an AI, then finalize and lock it. Locking stops later work from quietly breaking a finished lesson.

## Alternatives considered

- Merge lessons as soon as built. Rejected: untested lessons would reach `main`.
- Test only manually. Rejected: the independent AI test catches what the builder and owner stop seeing.

## Consequences

- A lesson takes more steps, which is intended for the pilot and then gets faster.
- Details in `docs/workflow.md` and `docs/testing.md`.

## Tell the supervisor? no
