# Desktop application

**Owner:** Majid

## Run or build with Electron on Windows x64

From the repository root, install dependencies with `npm ci`. Then run:

```powershell
npm run electron:start --workspace @learnai/desktop
npm run electron:build --workspace @learnai/desktop
```

The first command builds the renderer and opens it in Electron. The second creates an unsigned installer in `apps/desktop/dist-electron/`.

## Open the Tauri desktop app

Double-click root `run-desktop.bat`. It opens a local release build, the extracted executable in `apps/desktop/portable/`, or an installed LearnAI app. If none exists, it prints the download/development instructions. The GitHub Windows workflow publishes both a full installer and a smaller portable executable. A portable build needs installed WebView2, but not Rust or Node.

For live source updates, run `run-desktop.bat --dev` with Rust and Visual Studio C++ build tools installed. Portable/installed builds show their compiled snapshot until replaced with a newer build. Native execution and browser preview are separate checks.

## Run and verify the current web shell

From the repository root, run `npm ci`, then `python tools/dev.py lesson`. Open the local URL printed by Vite. `python tools/dev.py lesson-build` writes the production web assets to `apps/desktop/dist/`. A web asset build is not a Windows installer.

The book/logo introduction opens role selection. Student/teacher access is a passwordless local preview. Enter the teacher-configured class code and a Student ID; no secure authentication or sync is claimed.

## Routes

| Area                                   | Hash route                                         |
| -------------------------------------- | -------------------------------------------------- |
| Course home                            | `#/home`                                           |
| Chapter 1                              | `#/chapter/1`                                      |
| First classroom lecture                | `#/lesson/1.1`                                     |
| Traffic lecture                        | `#/lesson/1.2`                                     |
| Existing Chapter 1 activity / quiz     | `#/chapter/1/activity`, `#/chapter/1/quiz`         |
| Chapter 2                              | `#/chapter/2`                                      |
| Chapter 2 lectures                     | `#/lesson/2.1`, `#/lesson/2.2`, `#/lesson/2.3`     |
| Existing Chapter 2 activity / practice | append `/activity` or `/quiz` to the lecture route |
| Chapter 2 assessment                   | `#/chapter/2/quiz`                                 |

## Source boundaries

- `src/AppEntry.tsx`: opening branding and preview role boundary.
- `src/App.tsx`, `navigation.ts`, `CourseHome.tsx`: shell and route dispatch.
- `src/runtime.ts`, `audio.ts`, `lip-sync.ts`: Chapter 1 timeline, narration and mouth timing.
- `src/features/chapter-01/visual-learning/`: Lesson 1.1 classroom and computed demonstrations.
- `src/features/chapter-01/lesson-01-02/`: Lesson 1.2 scene and assessment.
- `src/features/chapter-02/visual-learning/`: focused lectures, narration and media preferences.
- `src/features/chapter-02/quiz/`: existing mixed task assessment.
- `activity/`, `progress/` and `features/guidance/`: existing delegated preview adapters; new module behaviour remains Khuzaima work under the cleanup task.
- `scripts/`: optional authoring/asset validation, not application runtime.
- `tests/`: regression checks. Cleanup leaves these files unchanged.

## Content and voice

Authored content lives under `content/chapters/`, never source code. See [the complete source map](../../docs/codebase-map.md). Lesson 1.1's existing Urdu recordings and Roman captions are preserved, with their provenance and quality limits in its `voice/REPLACEMENT.md`. Chapter 2 has English recordings, English/Urdu-script/Roman captions and separate interface controls; Chapter 2 Urdu recordings remain pending. A caption script does not imply a new recorded voice exists.

## Validation

```text
python tools/dev.py test
python tools/dev.py test-contracts
python tools/dev.py lint
python tools/dev.py typecheck
python tools/dev.py lesson-build
python tests/acceptance/P0-02/check_p0_02.py
python tests/acceptance/P1-contracts-01/check_p1_contracts_01.py
python tests/acceptance/P1-player-01/check_p1_player_01.py
```

Manual click-through, listening review, native packaging and i3/4 GB performance are recorded separately. Never infer them from unit tests.

## How to run and verify the Windows desktop app

For development, install Rust using rustup and Microsoft C++ Build Tools with the Desktop development with C++ workload, then restart your terminal. Run `npm ci`, then `make run-desktop`, `python tools/dev.py run-desktop`, or double-click `run-desktop.bat` in the repository root. `npm run desktop:info --workspace @learnai/desktop` reports missing prerequisites. The dev server uses port 4330; stop another server occupying that port first.

For a packaged app, open this PR's Windows desktop installer workflow, download the `LearnAI-Windows-x64-<commit>` artifact and unzip it. Run its NSIS setup EXE, then open LearnAI from the Start menu. No Node/Python/Rust installation is needed for the bundled lessons. The included WebView2 setup permits installation without a runtime download. The package is an unsigned development build, not a signed release.

Verify the book opening, role selection, Home, both chapters, lesson narration/captions, pause, seeking, mute and keyboard navigation. Close/reopen the app and check saved preview records. Disconnect the network and verify bundled content playback. Record the Windows version and machine specification. Current passwordless preview access remains a known SRS gap, not completed login. Python model training is not yet bundled or exposed by this shell.

The workflow must finish and produce an artifact before an installer is claimed. A green web build alone does not verify native installation or target-hardware performance.
