# Quiz

Owner: Majid.

Chapter quiz banks belong here. Lesson practice questions remain in each lesson quiz.json. Quiz computes scores; only Progress writes unlock state.

Reserved boundary, not a completed feature. Add material only under its approved spec.
See docs/module-boundaries.md for integration and ownership.
# Chapter 1 assessment

Owner: Majid. bank.json follows contracts/schemas/quiz-bank.schema.json.
strings.json supplies English and Roman Urdu question, option, explanation and UI
text. The 20 questions use examples taught in Lesson 1.1; Lesson 1.2 is not yet
delivered, so this is a reviewable introductory bank rather than final curriculum
coverage. Native-language and independent content review remain pending.

All options and questions are shuffled by packages/quiz per new attempt. The
correct answer is not displayed until submission. Each result has an explanation;
the bank is a local asset, not a tamper-resistant examination service.
