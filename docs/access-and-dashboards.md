# Access, class codes and dashboards

Status `[PROPOSED]`. This is outside the submitted proposal, so it needs both members' approval (decisions D9, D14, D15, D16) and a note to the supervisor. Owner of all of it: Khuzaima (`services/access`, `apps/teacher`, `apps/student`, `apps/progress`).

## 1. Principles

- **Codes only.** No email, no passwords, no other roles. Two kinds of people: teacher and student.
- **Minors.** Collect only name, class and progress. A student sees only their own data. A teacher sees only their own classes.
- **Progress belongs to the student record, never to a code.** Changing a code loses nothing.
- **Students go in order.** They cannot unlock chapters themselves. Only a teacher can.
- **Offline.** Everything works with no internet.

## 2. Codes

| Code | Who sets it | What it does |
|---|---|---|
| **Teacher code** | Created on the first launch of an install. The teacher can change it any time | Opens the teacher dashboard |
| **Class join code** | The teacher sets it (or generates one) for each class | Lets a student join that class |
| **Student code** `[PROPOSED]` | Generated when the student joins | Lets that student return and open their own progress |

Rules for every code:
- At least 6 characters, unique, case-insensitive.
- Stored hashed. Failed attempts are rate-limited.
- The teacher can set or regenerate any code at any time. When a code is changed, the old one stops working for new use immediately.
- A teacher can also switch a class's joining off (no new students) without changing anything else.

Open point (D9): what happens if the teacher forgets the teacher code. Proposal: a recovery file made at first launch and kept by the school, because there is no email to reset with.

## 3. How a student joins and returns `[PROPOSED]`, decision D16

1. The teacher creates a class and sets its **class join code**.
2. The student opens the app, enters the class join code and their name. No email.
3. The app creates the student record `{studentId, name, classId, codeHash}` and shows a personal **student code** once, to write down. The teacher can also see and reset it.
4. Next time, the student enters their student code and lands on their dashboard with their progress.

Why not "join code plus pick your name from a list"? Any classmate could pick someone else's name and see their progress, which breaks the privacy rule. The personal student code costs one extra step and avoids that. The alternative is a trade-off the owners can choose differently.

Changing the class join code later does not affect students who already joined, because they return with their own student code.

## 4. Student dashboard (`apps/student`)

What a student sees:
- A **chapter map**: each chapter is locked, open, or passed. Chapter 1 is always open. The next chapter opens when the student passes a chapter quiz (70%) or a teacher unlocks it.
- Lessons inside each chapter with their state (not started, in progress, completed) and the lesson quiz result.
- Their own quiz scores and attempts.
- A **Continue** button to the next thing to do.
- Concepts they have mastered (`concept_mastered` events).
- The Final Project Workspace card, which opens after Chapter 10.
- The language switch (Urdu / English).
- A way to leave the class or change their name is not in scope for the first version.

What a student never sees: other students' data, class results, any teacher control.

## 5. Teacher dashboard (`apps/teacher`)

What a teacher can do:
- Open the dashboard with the teacher code.
- **Create classes** and set or regenerate each class's join code; switch joining on or off.
- See the **roster** of a class: names and each student's personal code (and reset it).
- See each student's **results**: chapter state, lesson progress, quiz scores and attempts, time spent, weak concepts, and later the final project. The exact fields are decision D14.
- **Unlock a chapter** for one student or for the whole class. Every unlock is logged with the teacher, the time and the scope.
- Remove a student from a class.
- Export a class report (decision D14: format, and whether it is needed).

What a teacher never sees: another teacher's classes.

## 6. Where unlock state lives

Progress (`apps/progress`) is the only writer of unlock state and stores the **set** of unlocked chapters per student, not a single "current chapter". The Quiz module emits `chapter_passed`; Progress turns it into `chapter_unlocked {via: sequence}`. A teacher unlock arrives from the teacher dashboard as `chapter_unlocked {via: teacher, scope, teacherId}`.

## 7. The data question that is not decided yet (D15)

A class has many students on many lab PCs, and the teacher dashboard needs all of their results. With no internet, progress has to be stored and shared somehow. The options:

| Option | How it works | Cost |
|---|---|---|
| A. One lab server | One PC (or a school server) runs the data service on the local network; all student PCs connect to it | Needs a LAN and someone to keep the server on |
| B. Local on each PC with export | Each PC stores its own students; the teacher collects exports (file or USB) | No network needed, but results are not live |
| C. Cloud | A hosted service | Breaks offline-first and the minors rule; not proposed |

Until D15 is decided, the access service is designed behind one interface so A or B can be chosen without rewriting the dashboards. The Phase 1 slice uses a single-machine store.

## 8. Slice 1 (what must work end to end first)

A test class exists. A student joins with the class code, gets a student code, plays Lesson 1.1, passes quiz 1.Q at 70%, and Chapter 2 unlocks on their dashboard. A teacher opens the dashboard with the teacher code, sees that student's result, and unlocks a chapter.
