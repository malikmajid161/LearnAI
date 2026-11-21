# Accounts, class codes and dashboards

**DEFERRED (Phase S).** Decided on 2026-11-20: this is designed and built after the learning path works. Nothing here is built now. Until then the app uses a local progress stub behind the same Progress interface. This file records the direction so it is not lost.

Status `[PROPOSED]`, corrected on 2026-11-20 from Majid's explanation. It is outside the submitted proposal, so it needs both members' approval (decisions D9, D14, D16, D21) and a note to the supervisor. Owner of all of it: Khuzaima (`services/access`, `packages/teacher`, `packages/student`, `packages/progress`).

## What Majid described (the facts this file is built on)

- Each student logs in with **their own ID and password**, which they set up the first time.
- The teacher sets a **code** that students use when they first come to the system.
- The app must **work offline**. The lab computers also have **internet**, and **some chapters will use it**.
- **Everything is also stored on a server**, and the server's other jobs are decided later (D21). Offline plus a server means each PC keeps its data and syncs it.

## 1. Principles

- **Two kinds of people:** teacher and student. No other roles. No email addresses.
- **Minors.** Collect only a name, a student ID, a password (stored hashed, never in plain text) and progress. A student sees only their own data. A teacher sees only their own classes.
- **Progress belongs to the student account**, never to a code or a computer.
- **Students go in order.** They cannot unlock chapters themselves. Only a teacher can.
- **After sync the server holds the whole class**, so a teacher can see every student in one place.

## 2. Accounts and first-time setup `[PROPOSED]`

How the teacher's code and the student's own ID and password fit together:

1. **Teacher.** The first time the system is set up, the teacher creates their account (teacher ID and password) and creates a class. For each class the teacher sets a **class code**.
2. **Student, first time.** The student enters the class code, then chooses their own **student ID and password**. The account is created in that class.
3. **Student, every later time.** The student logs in with the student ID and password and lands on their dashboard with their own progress.
4. **The class code can be changed** by the teacher at any time. The old code stops working for new registrations immediately. Students who already registered are not affected, because they log in with their own ID and password.

Why keep a class code at all? It puts a new student in the right class and stops a stranger from registering.

Rules:
- Student ID is unique. Passwords are at least 6 characters, stored with a slow password hash, and wrong attempts are rate-limited.
- No email means no "forgot password" email. A student who forgets their password asks the teacher, who resets it to a temporary one that the student must change at the next login.
- The teacher's own password is the weak spot: if it is lost there is no email to recover it. Open point (D9): a recovery method kept by the school.

- Students set their own ID offline, so two PCs may pick the same ID. The ID is checked for uniqueness inside the class when the PC syncs; the later student chooses another. Their progress is not lost (see `architecture.md` section 3a).
- A student logs in offline on the PC where the account exists. On another PC the account is first synced from the server (internet once).

Questions for Majid (D9, D16): does the teacher also log in with an ID and password (proposed), and does the class code stay as the way into registration (proposed)?

## 3. Student dashboard (`packages/student`)

What a student sees:
- A **chapter map**: each chapter is locked, open, or passed. Chapter 1 is always open. The next chapter opens when the student passes a chapter quiz (70%) or a teacher unlocks it.
- Lessons inside each chapter with their state (not started, in progress, completed) and the lesson quiz result.
- Their own quiz scores and attempts.
- A **Continue** button to the next thing to do.
- Concepts they have mastered (`concept_mastered` events).
- The Final Project Workspace card, which opens after Chapter 10.
- The language switch (Urdu / English).

What a student never sees: other students' data or any teacher control.

## 4. Teacher dashboard (`packages/teacher`)

What a teacher can do:
- Log in with their own ID and password.
- **Create classes** and set or change each class's code; switch registration on or off.
- See the **roster** of a class and **each student's results**: chapter state, lesson progress, quiz scores and attempts, time spent, weak concepts, and later the final project. The exact fields are decision D14.
- **Reset a student's password** and remove a student.
- **Unlock a chapter** for one student or for a whole class. Every unlock is logged with the teacher, the time and the scope.
- Export a class report (decision D14: format, and whether it is needed).

What a teacher never sees: another teacher's classes.

## 5. Where unlock state lives

Progress (`packages/progress`) is the only writer of unlock state and stores the **set** of unlocked chapters per student, not a single "current chapter". The Quiz module emits `chapter_passed`; Progress turns it into `chapter_unlocked {via: sequence}`. A teacher unlock arrives from the teacher dashboard as `chapter_unlocked {via: teacher, scope: student|class, teacherId}`.

## 6. Offline and sync (D21, D24)

The app works fully offline. Each PC keeps accounts and progress locally, and syncs them to the server whenever the internet is available. The rules (append-only events, unique internal ids, how the server merges, how an ID clash is resolved) are in `architecture.md` section 3a.

Not decided (D21): what else the server does (for example lesson updates, training, the chatbot), where it is hosted (a school server or a hosted service), and who keeps it running. Users are minors, so the hosting choice needs a privacy check before it is made. Phase 1 uses a local test server so nothing is blocked.

What a teacher sees: the students on this PC at once, and the whole class after the PCs have synced.

## 7. Internet use

Some chapters will use the internet (for example the chatbot or text and image generation, D8). Rule: **every lesson spec states what it needs from the internet** (`none`, `optional` or `required`, and what for). A lesson that needs it shows a clear message when the PC is offline instead of failing. Which chapters use the internet is decision D22.

## 8. Slice 1 (what must work end to end first)

A teacher account and a class with a class code exist. With the network off, a student registers with the class code, chooses an ID and password, plays Lesson 1.1, passes quiz 1.Q at 70%, and Chapter 2 unlocks on their dashboard. The teacher logs in and sees that student's result and unlocks a chapter. When the network comes back, the progress syncs to a test server with nothing lost or duplicated.
