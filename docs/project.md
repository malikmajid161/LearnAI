# Project

## Summary

- **Title:** LearnAI: An Interactive Visual AI Learning Platform for Secondary School Students
- **Supervisor:** Dr. Jamal Hussain Shah
- **Team:** Muhammad Majid Ali (CIIT/FA23-BAI-045/WAH), Khuzaima Ishtiaq (CIIT/FA23-BAI-029/WAH)
- **Audience:** Class 9-10 students, beginners, no coding
- **Languages:** Urdu and English
- **Deployment goal:** installed in school computer labs

## The problem

Students study AI ideas but cannot apply them. Existing tools need coding, datasets or technical support. LearnAI closes that learning-to-practice gap with no-code visual lessons and guided activities where students create data, train simple models, test the results and learn to use AI responsibly.

## Fixed by the submitted proposal

Change these only with the supervisor's knowledge.

- 10 chapters, and each chapter ends with a quiz.
- A student needs at least 70% on a quiz to unlock progress.
- Each chapter moves from a real-world example, to a simple explanation, to a technical explanation, to a hands-on activity.
- Real training in two modes: from scratch and fine-tuning a pre-trained model. PyTorch and scikit-learn.
- A bilingual chatbot that gives a hint first and a fuller explanation later.
- A Final Project Workspace, which is the students' final exam project done after Chapter 10.
- Eight modules: Visual Learning Engine, Activity and Simulation Engine, Dataset Builder, AI Training and Testing Workspace, AI Applications and Tools Guide, Quiz and Level System, Progress and Guidance System, Final Project Workspace.

## Added since the proposal (tell the supervisor)

These are not in the submitted proposal. Each needs a note to Dr. Jamal and an entry in `decisions/`.

1. Accounts: a teacher sets a class code, students register with it and log in with their own ID and password, and the app works offline and syncs all data to a server (see `access-and-dashboards.md`).
2. A **teacher dashboard** (class results, codes, unlock).
3. A **student dashboard** (own progress, chapters, scores).
4. Teacher unlock of chapters for a student or a whole class.
5. Quiz levels: topic, lesson, chapter.
6. The split into 27 lessons (the proposal fixes only 10 chapters).

## Committee feedback to answer (October 2026, revise and resubmit)

The committee asked for: (a) the number of lessons and AI topics stated clearly, (b) real technical depth, not slides or API calls only, with a balanced workload, and (c) measurable success criteria. This plan answers them as follows, pending your confirmation.

- (a) 10 chapters, 27 lessons, 1 final project. See `curriculum.md`.
- (b) Real training and real model results behind every lesson (product rule 1), plus the training service and the dataset-to-model chain in Chapter 7.
- (c) Draft criteria below. Decision D6.

### Draft success criteria `[PROPOSED]`

| # | Criterion | How it is measured |
|---|---|---|
| 1 | All 27 lessons finalized | Every lesson in `docs/lesson-status.md` says `finalized` |
| 2 | Every lesson works in Urdu and English | Manual test and string completeness check |
| 3 | Real model behind every result | Acceptance tests compare model output with scikit-learn or PyTorch reference |
| 4 | Runs on the target lab PC with no internet | Run on an Intel i3 / 4 GB machine, offline |
| 5 | Gating works | A student cannot open a locked chapter; only a teacher unlock opens it |
| 6 | Students learn | Pilot with real students: pre-test and post-test score gain (needs a school and a date) |
| 7 | Students can use it unaided | Pilot: share of students who finish a lesson without help |
| 8 | Offline work syncs without loss | Two PCs work offline, then sync; compare totals on the server |

Criteria 6 and 7 depend on getting access to a class. That is a human task and a risk (see `risks.md`).

## Out of scope

- Email, social login, any user role other than teacher and student.
- Anything that sends student data to a third-party service.
- Phones and tablets. The target is lab PCs.
- Any class outside Class 9-10 content.
- Pre-recorded video lessons.

## Working agreement

- Two members (Majid is team lead), each with their own Builder, one shared Planner role, one contract (`AGENTS.md`).
- One owner per path, one lock holder per task. Most conflicts disappear when both are true.
- Lessons are built one at a time, in chapter order, and finished (tested and locked) before the next one starts.
- When something is unclear, a person is asked. Nobody guesses.
