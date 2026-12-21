# Khuzaima: current UI, modules and parallel work

Updated 30 November 2026. The current integrated UI is on **`build/cleanup-01`**, PR [#18](https://github.com/malikmajid161/LearnAI/pull/18), not `main`. Main still contains the earlier scaffolding. Old `feature/majid-*` and `feature/khuzaima-*` branch names do not override ownership in AGENTS.md section 4.

## Get the current UI without losing your work

In your own clone, first run `git status`. Commit your current changes on your own branch before switching; do not reset or overwrite them. Then:

```powershell
git fetch origin
git switch -c build/khuzaima-integration origin/build/cleanup-01
npm ci
python -m pip install -e "services/training[dev]"
python tools/dev.py lesson
```

Open the URL Vite prints (normally http://127.0.0.1:4330). If that port is occupied, close your old preview process rather than editing shared ports. This live preview updates as you save code. The current role screen is a passwordless preview, not completed authentication: enter an actual Student ID and the preview class code shown by the form. Placeholder text is not a filled field.

Your branch starts with all current UI files. Create a separate approved task branch from it for module work, or use your existing branch and review/merge the integration changes carefully. Open your PR against `build/cleanup-01` while it remains the integration branch. Never force-push another person's branch or merge into main without review.

## Your implementation folders

| Work | Code and tests | Lesson/chapter material |
|---|---|---|
| Reusable activity/simulation engine | `packages/widgets/sim/src/`, `packages/widgets/sim/tests/` | `content/chapters/chNN_*/lessonNN_MM_*/widget-config/` |
| Dataset Builder | `packages/widgets/dataset-builder/src/`, `packages/widgets/dataset-builder/tests/` | Dataset settings/assets in approved lesson activity paths; Chapter 7 is joint |
| Progress, attempt history, unlocks and guidance/chatbot engine | `packages/progress/src/`, `packages/progress/tests/` | `content/chapters/chNN_*/chatbot/knowledge.json` |
| Final Project Workspace | `packages/final-project/src/`, `packages/final-project/tests/` | `content/final-project/` under its approved spec |
| Access and sync, when their Phase S specs are approved | `services/access/`, `services/sync/` | No independent schema changes |
| Student/teacher dashboards, when approved | `packages/student/`, `packages/teacher/` | Follow their module specs |
| Chapter-level activities | Code stays in the owned module above | `content/chapters/chNN_*/activity/` |

Do not put TypeScript/Python code in content/. Put visible text/settings/audio/assets there. Every new visible label needs en and Urdu-script ur; Roman Urdu is for supplied captions/help. Keep stage/plots unmirrored.

## Find the existing UI and integration points

| Current screen | Source |
|---|---|
| Startup/login/course entry | `apps/desktop/src/AppEntry.tsx`, `features/access/` |
| Home and route resolution | `apps/desktop/src/CourseHome.tsx`, `navigation.ts`, `App.tsx` |
| Chapter 1 existing activity adapters | `apps/desktop/src/features/chapter-01/activity/` |
| Chapter 2 existing activity adapter | `apps/desktop/src/features/chapter-02/activity/Activity.tsx` |
| Chapter 2 temporary progress adapter | `apps/desktop/src/features/chapter-02/progress/store.ts` |
| Existing chatbot panel UI | `apps/desktop/src/features/guidance/GuidancePanel.tsx`, `guidance.css` |
| Chapter 3–4 guided lecture/What-if/practical quiz | `apps/desktop/src/features/guided-learning/` |

These desktop paths are integration adapters, not a second implementation location for your module. Coordinate changes with Majid because he owns the shell and is currently fixing the chatbot viewport. Prefer implementing a public provider in your module, then agree the narrow desktop mount/import change. Do not edit the player, stage, training service, quiz scoring or scene narration as a shortcut.

## What is ready and what still needs your provider

Chapter 1–4 lecture screens exist. Chapter 3–4 independent activity providers are still placeholders; their live lecture What-if controls and practical quiz tasks do not mean the independent activity module is complete. Durable Progress, ordered permissions, restored assessment deadlines and full account/sync behavior are also unfinished. Existing preview storage adapters are not the final Progress contract.

Before a task, read AGENTS.md, docs/ownership.md, docs/workflow.md section 8a, the locked SRS and its approved spec. Confirm your lock in your own table of docs/lesson-status.md. Implement only approved names/props/results/outcome IDs. Some Chapter 3–4 widget interfaces and mixed-format tracking contracts still await joint approval; write a question on your PR and continue independent work rather than inventing a shared interface. Never edit AGENTS.md, contracts/ or tests/acceptance/ to unblock yourself.

Run your module tests with `python tools/dev.py test-widgets-sim`, `test-widgets-dataset-builder`, `test-progress` or `test-final-project`, as applicable. Run lint/typecheck and the relevant acceptance commands from the task spec. Keep `[Builder] status:` updates on your PR with actual evidence and gaps.

## Native app download and updates

Open [Actions](https://github.com/malikmajid161/LearnAI/actions), choose the successful **Windows desktop preview (unsigned)** run for the desired commit, then download its **Unsigned-Preview-Installer** or **Unsigned-Preview-Portable** artifact. The installer creates the original-logo Desktop/Start Menu icons. A portable ZIP contains `learnai-desktop.exe`. Artifacts are build snapshots and do not live-update when source changes; check the run's commit SHA.

The app currently lacks a publicly trusted publisher certificate. Smart App Control may block previews. Do not claim preview artifacts are trusted/signed or disable security as a release solution. See `docs/windows-signing.md`. For native live development install Rust, Microsoft C++ build tools and WebView2, then run `run-desktop.bat --dev`. Ordinary users use the installed LearnAI icon.

Suggested first handoff: report your current branch and approved activity task/spec on PR #18, implement its widget in `packages/widgets/sim`, and coordinate one desktop integration change. This guide inventories the current code; it does not silently approve new contracts or change module ownership.
