# Chapter 1 quiz

Owner: Majid. ChapterQuiz.tsx renders the welcome, attempt, review and results.
Question content and bilingual strings live in the chapter's quiz content folder.
The reusable scoring/shuffle engine lives in packages/quiz and knows no React.

Routes: #/chapter/1/quiz, linked from the Chapter 1 overview and lesson controls.
Twenty questions are answered per attempt. All must be answered before submitting.
14/20 passes; retries reshuffle questions and options, and retain session history.
Changing language or question position retains answers. No chatbot is mounted.

Owner follow-up: the chapter overview shows last marks, percentage, pass/retry
status and best score. preview-results.ts saves this anonymous summary in browser
localStorage, validates it on reload and tolerates blocked storage. It is not an
account record, school sync or an unlock decision. The app passes real submitted
grading results to this adapter. No attempt displays a made-up zero score.

onOutcomes returns quiz_submitted and eligible chapter_passed payloads to the
composition layer. It does not save student records or unlock chapters. The
desktop exposes these payloads through learnai:quiz-outcomes for future Progress
integration; the UI explicitly identifies these as session preview results.
