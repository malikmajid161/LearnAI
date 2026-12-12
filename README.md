# LearnAI

LearnAI is an offline Windows learning app with interactive AI lessons and model experiments.

| Find the code for | Open |
| --- | --- |
| Home and navigation | [React Home](app/src/CourseHome.tsx), [routes](app/src/navigation.ts) |
| Chapter 1 activity | [Activity entry](chapters/ch01_what_is_ai/activity/LessonOneActivity.tsx), [object recognition lab](chapters/ch01_what_is_ai/activity/ObjectLab.tsx) |
| Chapter 2 interface | [Chapter 2 React entry](chapters/ch02_data_the_fuel_of_ai/ui/ChapterTwo.tsx) |
| Chapters 3 and 4 interface | [Shared React route](app/src/features/guided-learning/GuidedCourse.tsx), [Chapter 3 content](chapters/ch03_how_machines_learn), [Chapter 4 content](chapters/ch04_training_and_evaluating_models) |
| Actual ML computations | [Nearest-example classifier](packages/widgets/sim/src/recognizer.ts), [training and evaluation](app/src/features/guided-learning/computation.ts) |
| Lesson player and character animation | [Player engine](packages/player/src/engine/index.ts), [classroom renderer](packages/stage/src/LearningRoom3D.tsx) |
| Windows app startup | [Launcher](run-learnai.bat), [Electron entry](app/electron/main.cjs) |

Run `run-learnai.bat --source` on Windows with Node.js installed. Chapters 5–10 are placeholders.
