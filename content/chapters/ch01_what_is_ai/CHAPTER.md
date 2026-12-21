# Chapter 1: What is AI?

| Lesson | Title | Folder |
|---|---|---|
| 1.1 | What is AI? | `lesson01_01_what_is_ai/` |
| 1.2 | AI versus ordinary software | `lesson01_02_ai_versus_ordinary_software/` |

The status and lock of every lesson are in `docs/lesson-status.md`. A lesson folder is created when work on that lesson starts. In every lesson the scene part is Majid's and the activity part is Khuzaima's (`docs/ownership.md`).

The chapter ends with a chapter quiz. The chapter quiz gates the next chapter at 70% (decision D7, `docs/open-questions.md`).

## Developer navigation (not student UI)

- Visual learning: visual-learning/README.md indexes lesson scene/audio content;
  code is apps/desktop/src/features/chapter-01/visual-learning/.
- Activity: activity/ holds chapter material; lesson widget-config/ owns activity
  text/settings; code is apps/desktop/src/features/chapter-01/activity/.
- Quiz: quiz/ holds chapter questions when implemented; engine packages/quiz.
- Chatbot: chatbot/ holds knowledge when implemented; engine packages/progress.
- Full code map: apps/desktop/src/features/chapter-01/README.md.

These folders do not add developer information to the app interface.
