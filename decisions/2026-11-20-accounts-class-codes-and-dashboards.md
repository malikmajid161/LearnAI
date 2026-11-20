# Accounts, class codes, teacher and student dashboards

Date: 2026-11-20
Status: unconfirmed
Proposed by: Majid (each student has their own ID and password; the teacher sets a code; both dashboards), Planner (how the pieces fit)
Confirmed by: (both members pending)
Open question id: D9, D14, D16

## Decision

- A teacher account (ID and password) creates classes and sets a **class code** for each. `[PROPOSED]`
- A student registers once with the class code and chooses their own **student ID and password**. After that the student logs in with the ID and password.
- There is a **teacher dashboard** and a **student dashboard**. Details in `docs/access-and-dashboards.md`.
- All of this is kept on each PC and synced to a server (see `2026-11-20-offline-first-with-server-sync.md`).

This replaces two earlier versions of the plan: first "class join code plus personal student code", then "one access code set on each computer".

## Why

Students must be grouped by class and progress tracked per student. The teacher needs to see class results and unlock chapters. Own IDs and passwords are what Majid described; the class code keeps strangers from registering.

## Alternatives considered

- A code on each computer and no accounts. Rejected: progress could not follow a student across computers.
- Class code plus choosing a name from a list. Rejected: a classmate could open someone else's progress.
- Email accounts. Rejected for minors.

## Consequences

- Outside the submitted proposal. The supervisor must be told.
- Passwords of minors are stored, so they must be hashed and the server needs a privacy check (D21).
- No email means no password-reset email: the teacher resets a student's password. How a lost teacher password is recovered is open (D9).

## Tell the supervisor? yes
