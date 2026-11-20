# LearnAI — Month 1, Task 1

An offline bilingual classroom prototype implementing Chapter 3's live mandi Scenes 5–6, following the root `AGENTS.md`.

**Preview:** [http://127.0.0.1:4320/](http://127.0.0.1:4320/) while the development server is running. Press **Play the lesson**. Characters move as layered Phaser puppets, ten mangoes fly onto the graph, and real worker computations train Robo's line. This is not a video or clickable still images.

## Quick start

From this repository root (Node 22+, Python 3.11+):

```powershell
npm ci
npm run dev
```

For the offline production demo after a one-time build:

```powershell
npm run build
npm run demo
```

The production demo opens at `http://127.0.0.1:4322/`. Fonts, vector art, the worker and model are bundled. Initial dependency installation needs internet; running the built lesson does not.

## Backend

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8765
```

The live scene runs entirely in the browser worker and does not need the backend server. FastAPI supplies real numerical prediction and health/capability contracts for the future sidecar.

## Checks

```powershell
npm run lint
npm run typecheck
npm test
.\.venv\Scripts\python.exe -m ruff check backend tools
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe tools/check_chapter.py
.\.venv\Scripts\python.exe tools/validate_models.py --report docs/model-validation.json
npm run build
cd frontend
npx playwright install chromium
cd ..
npm run test:smoke
```

Linux CI uses `python` instead of the Windows venv path. The reference is pinned to scikit-learn 1.5.2; tested locally on Python 3.12 and configured for Python 3.11 in CI.

## Implemented

- React, strict TypeScript, Vite, Tailwind, Radix/shadcn Button, Zustand, React Router, Framer Motion for UI and bilingual i18next.
- Async Director with the specified command vocabulary, mitt events, cancellation, pause/resume, 0.5–2× speed, replay and What if.
- Comlink worker perceptron with seed 42 and events after every actual training step.
- Independently animated puppet parts, curved mango flights, actual feature positions, smooth learned line movement, real errors/epochs and model-driven reactions.
- Student edits through the same model port as autopilot; predictions and retraining on the changed state.
- Urdu text and RTL layout with unmirrored canvas, bundled Nunito and Noto Nastaliq Urdu.
- FastAPI scaffold, exact model comparison tools, scene schema, content/style checks, tests, GitHub CI, Tauri source and Windows release workflow.

## Scope and remaining verification

Month 1 is this task's scope. Complete Chapter 3, recorded voices, final production art, M3 webcam builder and M4 PyTorch image training belong to later roadmap tasks. Root `dist/` preserves the earlier experiment and is not the active app; its README describes that version.

Read [architecture](docs/architecture.md), [commands](docs/director-commands.md), [decisions](docs/decisions.md), [handoffs](docs/handoffs.md), and [validation](docs/validation.md). Final artwork H-001–H-004, native Urdu review, actual GitHub CI execution, installer build and target lab-PC checks remain explicit pending items.

## Asset intake

Exact prompts, filenames and checks are in `docs/handoffs.md`. Drop results in `content/_inbox/`. Run `python tools/intake.py` for identification and technical inspection. No artwork is silently approved or marked integrated.
