# Codebase map

Use this index to locate the implementation before changing it. Ownership stays with the named member.

## Start here

| Need | Location |
|---|---|
| App startup, roles and routing | `apps/desktop/src/AppEntry.tsx`, `App.tsx`, `navigation.ts` |
| Chapter 1 lesson 1.1 | `apps/desktop/src/features/chapter-01/visual-learning/`, `runtime.ts` |
| Chapter 1 lesson 1.2 | `apps/desktop/src/features/chapter-01/lesson-01-02/` |
| Chapter 2 lectures | `apps/desktop/src/features/chapter-02/visual-learning/` |
| Chapter 2 authored content | `content/chapters/ch02_data_the_fuel_of_ai/lesson02_*/` |
| Chapter 3–4 live scenes, calculations and practical assessment UI | `apps/desktop/src/features/guided-learning/` |
| Chapter 3 lessons | `content/chapters/ch03_how_machines_learn/lesson03_*/` |
| Chapter 4 lessons | `content/chapters/ch04_training_and_evaluating_models/lesson04_*/` |
| Chapter quizzes | `content/chapters/chNN_*/quiz/`, chapter UI `quiz/` folders |
| Widget logic | `packages/widgets/sim/src/` (Khuzaima) |
| Local guidance engine | `packages/progress/src/guidance.ts` (Khuzaima) |
| Training service | `services/training/app/` (Majid) |
| Narration regeneration | `apps/desktop/scripts/` |
| Validation commands | `tools/dev.py`, `tests/acceptance/` (read-only tests) |

## Sources

| File | Owner | Purpose |
|---|---|---|
| `apps/desktop/scripts/build_digit_model.py` | Majid | Build_digit_model implementation |
| `apps/desktop/scripts/check_lesson.py` | Majid | Check_lesson implementation |
| `apps/desktop/scripts/generate_chapter_two_voice.ps1` | Majid | Generate_chapter_two_voice implementation |
| `apps/desktop/scripts/generate_l12_voice.ps1` | Majid | Generate_l12_voice implementation |
| `apps/desktop/scripts/generate_urdu.py` | Majid | Generate_urdu implementation |
| `apps/desktop/scripts/generate_voice.ps1` | Majid | Generate_voice implementation |
| `apps/desktop/scripts/package_chapter_two_voice.py` | Majid | Package_chapter_two_voice implementation |
| `apps/desktop/scripts/package_voice.py` | Majid | Package_voice implementation |
| `apps/desktop/src/App.tsx` | Majid | Routes the learning app and coordinates the Chapter 1 runtime |
| `apps/desktop/src/AppEntry.tsx` | Majid | App entry implementation |
| `apps/desktop/src/BrandLogo.tsx` | Majid | Brand logo implementation |
| `apps/desktop/src/CourseHome.tsx` | Majid | Course home implementation |
| `apps/desktop/src/InterfaceLanguage.tsx` | Majid | Interface language implementation |
| `apps/desktop/src/audio.ts` | Majid | Plays bundled narration with pause, seek and timing coordination |
| `apps/desktop/src/features/access/AccessEntry.tsx` | Majid | Access entry implementation |
| `apps/desktop/src/features/access/access.css` | Majid | Access implementation |
| `apps/desktop/src/features/access/preview-access.ts` | Majid | Preview access implementation |
| `apps/desktop/src/features/chapter-01/ChapterNavigation.tsx` | Majid | Chapter navigation implementation |
| `apps/desktop/src/features/chapter-01/activity/Explore.tsx` | Majid | Explore implementation |
| `apps/desktop/src/features/chapter-01/activity/LiveEvidence.tsx` | Majid | Live evidence implementation |
| `apps/desktop/src/features/chapter-01/activity/activity.css` | Majid | Activity implementation |
| `apps/desktop/src/features/chapter-01/activity/practice.ts` | Majid | Practice implementation |
| `apps/desktop/src/features/chapter-01/chapter-navigation.css` | Majid | Chapter navigation implementation |
| `apps/desktop/src/features/chapter-01/lesson-01-02/LessonTwo.tsx` | Majid | Lesson two implementation |
| `apps/desktop/src/features/chapter-01/lesson-01-02/lesson.css` | Majid | Lesson implementation |
| `apps/desktop/src/features/chapter-01/lesson-01-02/quiz/LessonQuiz.tsx` | Majid | Lesson quiz implementation |
| `apps/desktop/src/features/chapter-01/lesson-01-02/visual-learning/TrafficVisual.tsx` | Majid | Traffic visual implementation |
| `apps/desktop/src/features/chapter-01/lesson-01-02/visual-learning/WhatIf.tsx` | Majid | What if implementation |
| `apps/desktop/src/features/chapter-01/lesson-01-02/visual-learning/traffic.ts` | Majid | Traffic implementation |
| `apps/desktop/src/features/chapter-01/quiz/ChapterQuiz.tsx` | Majid | Chapter quiz implementation |
| `apps/desktop/src/features/chapter-01/quiz/ReasoningLab.tsx` | Majid | Reasoning lab implementation |
| `apps/desktop/src/features/chapter-01/quiz/preview-results.ts` | Majid | Preview results implementation |
| `apps/desktop/src/features/chapter-01/quiz/quiz.css` | Majid | Quiz implementation |
| `apps/desktop/src/features/chapter-01/shared/lesson-examples.ts` | Majid | Lesson examples implementation |
| `apps/desktop/src/features/chapter-01/visual-learning/Board.tsx` | Majid | Board implementation |
| `apps/desktop/src/features/chapter-01/visual-learning/EverydayBoard.tsx` | Majid | Everyday board implementation |
| `apps/desktop/src/features/chapter-01/visual-learning/LearningLayout.tsx` | Majid | Learning layout implementation |
| `apps/desktop/src/features/chapter-01/visual-learning/LessonNotes.tsx` | Majid | Lesson notes implementation |
| `apps/desktop/src/features/chapter-01/visual-learning/ThoughtBubble.tsx` | Majid | Thought bubble implementation |
| `apps/desktop/src/features/chapter-01/visual-learning/calculations.ts` | Majid | Calculations implementation |
| `apps/desktop/src/features/chapter-01/visual-learning/everyday-data.ts` | Majid | Everyday data implementation |
| `apps/desktop/src/features/chapter-01/visual-learning/lab.ts` | Majid | Lab implementation |
| `apps/desktop/src/features/chapter-01/visual-learning/lesson-one.css` | Majid | Lesson one implementation |
| `apps/desktop/src/features/chapter-02/ChapterTwo.tsx` | Majid | Chapter two implementation |
| `apps/desktop/src/features/chapter-02/activity/Activity.tsx` | Majid | Activity implementation |
| `apps/desktop/src/features/chapter-02/chapter.css` | Majid | Chapter implementation |
| `apps/desktop/src/features/chapter-02/content.ts` | Majid | Content implementation |
| `apps/desktop/src/features/chapter-02/data/models.ts` | Majid | Computes Chapter 2 evidence statistics and nearest-example predictions |
| `apps/desktop/src/features/chapter-02/progress/store.ts` | Majid | Maintains the existing module state and persistence boundary |
| `apps/desktop/src/features/chapter-02/quiz/Assessment.tsx` | Majid | Assessment implementation |
| `apps/desktop/src/features/chapter-02/quiz/TaskInput.tsx` | Majid | Task input implementation |
| `apps/desktop/src/features/chapter-02/quiz/tasks.ts` | Majid | Tasks implementation |
| `apps/desktop/src/features/chapter-02/visual-learning/DataVisual.tsx` | Majid | Renders editable evidence controls and computed results |
| `apps/desktop/src/features/chapter-02/visual-learning/LessonPlayer.tsx` | Majid | Coordinates Chapter 2 narration, captions, seeking and understanding checks |
| `apps/desktop/src/features/chapter-02/visual-learning/Scene.tsx` | Majid | Renders the focused Chapter 2 guided visual from current evidence |
| `apps/desktop/src/features/chapter-02/visual-learning/SceneIcon.tsx` | Majid | Scene icon implementation |
| `apps/desktop/src/features/chapter-02/visual-learning/media.ts` | Majid | Stores narration and caption preferences independently of interface language |
| `apps/desktop/src/features/guidance/GuidancePanel.tsx` | Majid | Guidance panel implementation |
| `apps/desktop/src/features/guidance/guidance.css` | Majid | Retrieves authored chapter hints and explanations without network access |
| `apps/desktop/src/home-layout.css` | Majid | Home layout implementation |
| `apps/desktop/src/index.ts` | Majid | Preserves this module public exports and scaffold entry point |
| `apps/desktop/src/lip-sync.ts` | Majid | Lip sync implementation |
| `apps/desktop/src/main.tsx` | Majid | Starts the application entry point |
| `apps/desktop/src/navigation.ts` | Majid | Navigation implementation |
| `apps/desktop/src/runtime.ts` | Majid | Connects Lesson 1.1 content, player, stage, audio and computed scene state |
| `apps/desktop/src/startup.css` | Majid | Startup implementation |
| `apps/desktop/src/styles.css` | Majid | Styles implementation |
| `apps/desktop/src/theme.css` | Majid | Theme implementation |
| `apps/desktop/src/ui-foundations.css` | Majid | Ui foundations implementation |
| `apps/desktop/vite.config.ts` | Majid | Vite.config implementation |
| `packages/final-project/src/index.ts` | Khuzaima | Preserves this module public exports and scaffold entry point |
| `packages/player/preview/labels.ts` | Majid | Labels implementation |
| `packages/player/preview/main.tsx` | Majid | Starts the application entry point |
| `packages/player/preview/preview.css` | Majid | Preview implementation |
| `packages/player/preview/preview.tsx` | Majid | Preview implementation |
| `packages/player/preview/store.ts` | Majid | Maintains the existing module state and persistence boundary |
| `packages/player/src/engine/index.ts` | Majid | Preserves this module public exports and scaffold entry point |
| `packages/player/src/engine/text.ts` | Majid | Text implementation |
| `packages/player/src/engine/types.ts` | Majid | Types implementation |
| `packages/player/src/index.ts` | Majid | Preserves this module public exports and scaffold entry point |
| `packages/player/src/view/PlayerView.tsx` | Majid | Player view implementation |
| `packages/player/vite.config.ts` | Majid | Vite.config implementation |
| `packages/progress/src/guidance.ts` | Khuzaima | Retrieves authored chapter hints and explanations without network access |
| `packages/progress/src/index.ts` | Khuzaima | Preserves this module public exports and scaffold entry point |
| `packages/quiz/src/index.ts` | Majid | Preserves this module public exports and scaffold entry point |
| `packages/stage/src/Classroom.tsx` | Majid | Classroom implementation |
| `packages/stage/src/Mouth.tsx` | Majid | Mouth implementation |
| `packages/stage/src/index.ts` | Majid | Preserves this module public exports and scaffold entry point |
| `packages/stage/src/world.ts` | Majid | World implementation |
| `packages/tools-guide/src/index.ts` | Majid | Preserves this module public exports and scaffold entry point |
| `packages/widgets/dataset-builder/src/index.ts` | Khuzaima | Preserves this module public exports and scaffold entry point |
| `packages/widgets/sim/src/everyday-ai.ts` | Khuzaima | Computes the existing handwriting, word and recommendation teaching examples |
| `packages/widgets/sim/src/index.ts` | Khuzaima | Preserves this module public exports and scaffold entry point |
| `packages/widgets/sim/src/recognizer.ts` | Khuzaima | Computes nearest-example object recognition from labelled feature measurements |
| `services/training/app/__init__.py` | Majid | __init__ implementation |
| `services/training/app/main.py` | Majid | Starts the application entry point |
