# LearnAI module guide

Open this file in Markdown Preview (Ctrl+Shift+V in VS Code). Use Ctrl+F to find a feature or Ctrl+P to open its file by name. The active desktop and browser app lives in **app/**. The older **apps/desktop/** tree is legacy.

## Accounts and classrooms

| Feature | Start here |
|---|---|
| Student sign-in and account creation | [AccessEntry](app/src/features/access/AccessEntry.tsx) |
| Student password help and class code validation | [StudentPasswordHelp](app/src/features/access/StudentPasswordHelp.tsx) · [Validation](packages/progress/src/validate.ts) |
| Find school and select teacher | [TeacherPicker](app/src/features/access/TeacherPicker.tsx) · [Windows discovery](app/electron/find-server.cjs) · [Server discovery](services/access/discovery.py) |
| School login and hosting | [SchoolSignIn](app/src/features/access/SchoolSignIn.tsx) · [SchoolHostPanel](app/src/features/access/SchoolHostPanel.tsx) · [Access service](services/access/) |
| Teacher dashboard and join requests | [SchoolTeacherHome](app/src/features/access/SchoolTeacherHome.tsx) · [TeacherHome](app/src/features/access/TeacherHome.tsx) |
| Reports and marks | [ClassReport](app/src/features/access/ClassReport.tsx) · [StudentDetail](app/src/features/access/StudentDetail.tsx) · [MyMarks](app/src/features/marks/MyMarks.tsx) |
| Saved progress and sync | [Progress](packages/progress/) · [Sync](services/sync/) |

## Learning and activities

| Feature | Start here |
|---|---|
| Home and navigation | [CourseHome](app/src/CourseHome.tsx) · [CourseWorkspace](app/src/CourseWorkspace.tsx) · [Navigation](app/src/navigation.ts) |
| All ten chapters | [Chapter folders](chapters/) · [Content](content/) |
| Chapter 1 and 2 activities | [What is AI](chapters/ch01_what_is_ai/activity/) · [Data](chapters/ch02_data_the_fuel_of_ai/ui/activity/) |
| Chapter 3 and 4 activities | [GuidedPlayer](app/src/features/guided-learning/GuidedPlayer.tsx) |
| Lessons, narration and stories | [LessonStage](app/src/features/guided-learning/LessonStage.tsx) · [StoryPlayer](app/src/features/narrated-learning/StoryPlayer.tsx) · [StoryTheatre](app/src/features/story-theatre/StoryTheatre.tsx) |
| Quiz screens, logic and tests | [MixedLessonQuiz](app/src/features/assessment/MixedLessonQuiz.tsx) · [Quiz package](packages/quiz/) · [Tests](packages/quiz/tests/) |
| Practice and hints | [ExtraActivityPage](app/src/features/chapter-practice/ExtraActivityPage.tsx) · [GuidancePanel](app/src/features/guidance/GuidancePanel.tsx) |
| Datasets and image training | [DatasetBuilder](app/src/features/dataset-builder/DatasetBuilder.tsx) · [ImageTraining](app/src/features/image-training/ImageTraining.tsx) |
| Model training and charts | [TrainingLab](app/src/features/training-lab/TrainingLab.tsx) · [NumericLab](app/src/features/training-lab/NumericLab.tsx) · [ResultCharts](app/src/features/training-lab/ResultCharts.tsx) · [Python service](services/training/) |
| AI tools and final project | [ToolsGuide](app/src/features/tools-guide/ToolsGuide.tsx) · [GroqLab](app/src/features/training-lab/GroqLab.tsx) · [Final project](packages/final-project/) |

## Interface and builds

| Feature | Start here |
|---|---|
| Startup and public website | [Main](app/src/main.tsx) · [AppEntry](app/src/AppEntry.tsx) · [PublicWebEntry](app/src/features/access/PublicWebEntry.tsx) |
| Colours, icons and language | [Theme](app/src/theme.css) · [ChapterTopicIcon](app/src/ChapterTopicIcon.tsx) · [Language](app/src/InterfaceLanguage.tsx) · [Urdu](app/src/interface-urdu.json) |
| Windows app and updates | [Electron main](app/electron/main.cjs) · [Portable updater](app/electron/portable-updater.cjs) · [Installer updater](app/electron/updater.cjs) |
| Build and deployment | [App scripts](app/package.json) · [GitHub workflows](.github/workflows/) · [Developer handoff](docs/current-workspace-handoff.md) |
