# Chapter 1 - code navigation

This map is for developers only. It is not rendered in the student interface.

| Part            | Owner       | Where to work                                                                                                     |
| --------------- | ----------- | ----------------------------------------------------------------------------------------------------------------- |
| Visual learning | Majid       | visual-learning/: Board.tsx, EverydayBoard.tsx, ThoughtBubble.tsx, lab.ts, calculations.ts, everyday-data.ts      |
| Activity        | Khuzaima    | activity/: Explore.tsx is the hands-on UI; practice.ts is its state/logic                                         |
| Shared examples | Coordinated | shared/lesson-examples.ts; changing these affects both guided and hands-on examples                               |
| Quiz            | Majid       | quiz/ChapterQuiz.tsx and quiz.css for UI; packages/quiz for engine; content/chapters/ch01_what_is_ai/quiz for questions and strings |
| Chatbot         | Khuzaima    | packages/progress for engine; content/chapters/ch01_what_is_ai/chatbot for chapter knowledge; not yet implemented |

Narration, beat timeline, scene text, audio and voice timing:
content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/.
Activity text and model configuration: that lesson's widget-config/.
Shell integration and routing: apps/desktop/src/App.tsx and runtime.ts.
Reusable player/stage/model engines remain in packages/; do not copy them here.
Tests are in apps/desktop/tests, including lesson.test.ts and practice.test.ts.

Keep canonical scene paths stable. Use the existing widget/result/progress/context
contracts when adding quiz and chatbot; do not read or mutate another module's
internal state. Unimplemented modules are not exposed as working UI features.
