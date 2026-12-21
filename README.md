# LearnAI

LearnAI is an offline Windows learning app with interactive AI lessons and model experiments.

Start with the [current workspace handoff](docs/current-workspace-handoff.md) for
pull/run commands, current module paths and verification steps.

## Run and demo

Run `run-learnai.bat --source` on Windows with Node.js installed. From Home, select **Tutorial**. Set training passes to zero, run the comparison, then increase the pass count and run again. Both classifiers use the same 24 held-out examples. You can also flip training labels and inspect a specific test example in the two confusion matrices.

The model lab uses a small, bundled dataset of illustrative measurements. All predictions and metrics are calculated locally.

## Source map

| Find the code for | Open |
| --- | --- |
| Home and navigation | [React Home](app/src/CourseHome.tsx), [routes](app/src/navigation.ts) |
| Chapter 1 activity | [Easy AI concept activity](chapters/ch01_what_is_ai/activity/LessonOneActivity.tsx), [activity content](chapters/ch01_what_is_ai/activity/meaning-content.ts) |
| Chapter 2 interface | [Chapter 2 React entry](chapters/ch02_data_the_fuel_of_ai/ui/ChapterTwo.tsx) |
| Chapters 3 and 4 interface | [Shared React route](app/src/features/guided-learning/GuidedCourse.tsx), [Chapter 3 content](chapters/ch03_how_machines_learn), [Chapter 4 content](chapters/ch04_training_and_evaluating_models) |
| Actual ML computations | [Nearest-example classifier](packages/widgets/sim/src/recognizer.ts), [training and evaluation](app/src/features/guided-learning/computation.ts) |
| Compare classifiers | [Tutorial](app/src/features/guided-learning/ModelLab.tsx) |
| Lesson player and character animation | [Player engine](packages/player/src/engine/index.ts), [classroom renderer](packages/stage/src/LearningRoom3D.tsx) |
| Windows app startup | [Launcher](run-learnai.bat), [Electron entry](app/electron/main.cjs) |

Chapters 5–10 are placeholders. [Project instructions](AGENTS.md) and [data contracts](contracts/) live alongside the source.

## Activity implementation handoff

Khuzaima: read [ACTIVITY_DESIGN_HANDOFF.md](ACTIVITY_DESIGN_HANDOFF.md) before changing activities. It defines the required shared design, light/dark themes, basic-English teaching approach, real computed outcomes, progress isolation and per-activity acceptance checklist. Work one activity at a time.

The active app source is `app/`. Start with `npm install` and `npm run dev --workspace @learnai/desktop`. Default zoom is 80%. Legacy `apps/desktop/` and older planning documents are preserved for history; use the current handoff for interface implementation.

Current limitations are recorded in the [HCI review](.groot/specs/course-ai-lab/hci-review.md). Thirty numbered lesson shells do not mean thirty complete lessons; unbuilt content remains locked. Progress is account-scoped; connected school sessions sync through the school server.

## Current learning lab code map

The runnable Electron app is `app/`. `apps/desktop/` is legacy source.

- `app/src/features/tools-guide/LearnWithLlms.tsx`: bilingual AI chat learning guide and practice prompts.
- `app/src/features/training-lab/GroqSetup.tsx`: teacher enters a masked key and explicitly presses Connect key. Pasting and window focus do not submit it.
- `app/src/features/training-lab/NumericLab.tsx`: numerical model settings, computed metrics and new-input regression predictions.
- `app/src/features/training-lab/ResultCharts.tsx`: actual/predicted and residual plots, cluster projections and PCA variance bars, using computed results.
- `app/src/features/training-lab/TrainingTrace.tsx`: actual worker events and measured training loss.
- `packages/widgets/dataset-builder/src/numeric.ts`: offline regression, K-means, DBSCAN and PCA computation.
- `services/access/app/online.py`: authenticated optional public datasets and Groq integration; teacher keys remain on the server.

Online features need a connected school server. Local learning and numerical training work offline. Generated datasets are marked synthetic and validated before saving. The Groq key is entered through the teacher UI, never through source files or chat.

## Open LearnAI on a phone or laptop

The public browser build provides one-tap learning, English/Urdu lessons, quizzes, and model labs with device-local progress. Mobile menus and secondary information collapse to keep the main screen compact. The public website also offers the Windows installer and portable EXE from GitHub Releases. See [public web deployment and limits](docs/public-web.md).
