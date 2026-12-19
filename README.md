# LearnAI

LearnAI is an offline Windows learning app with interactive AI lessons and model experiments.

## Run and demo

Run `run-learnai.bat --source` on Windows with Node.js installed. From Home, select **Compare AI models**. Set training passes to zero, run the comparison, then increase the pass count and run again. Both classifiers use the same 24 held-out examples. You can also flip training labels and inspect a specific test example in the two confusion matrices.

The model lab uses a small, bundled dataset of illustrative measurements. All predictions and metrics are calculated locally.

## Source map

| Find the code for | Open |
| --- | --- |
| Home and navigation | [React Home](app/src/CourseHome.tsx), [routes](app/src/navigation.ts) |
| Chapter 1 activity | [Activity entry](chapters/ch01_what_is_ai/activity/LessonOneActivity.tsx), [object recognition lab](chapters/ch01_what_is_ai/activity/ObjectLab.tsx) |
| Chapter 2 interface | [Chapter 2 React entry](chapters/ch02_data_the_fuel_of_ai/ui/ChapterTwo.tsx) |
| Chapters 3 and 4 interface | [Shared React route](app/src/features/guided-learning/GuidedCourse.tsx), [Chapter 3 content](chapters/ch03_how_machines_learn), [Chapter 4 content](chapters/ch04_training_and_evaluating_models) |
| Actual ML computations | [Nearest-example classifier](packages/widgets/sim/src/recognizer.ts), [training and evaluation](app/src/features/guided-learning/computation.ts) |
| Compare classifiers | [Model Lab](app/src/features/guided-learning/ModelLab.tsx) |
| Lesson player and character animation | [Player engine](packages/player/src/engine/index.ts), [classroom renderer](packages/stage/src/LearningRoom3D.tsx) |
| Windows app startup | [Launcher](run-learnai.bat), [Electron entry](app/electron/main.cjs) |

Chapters 5–10 are placeholders. [Project instructions](AGENTS.md) and [data contracts](contracts/) live alongside the source.
