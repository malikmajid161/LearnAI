# LearnAI

An offline bilingual AI learning platform under design and development. **The current implementation is a partial supervised-learning prototype for Lesson 3.1**, not a completed chapter or finished curriculum. The agreed lesson plan is in [Curriculum](docs/curriculum.md).

Read [How it was built](docs/HOW_IT_WAS_BUILT.md) for the implementation, completed work, limitations and the planned Human Resource Machine-inspired character direction.

**Preview:** [http://127.0.0.1:4320/](http://127.0.0.1:4320/) while the development server is running. Press **Play the lesson**. Mango examples move to their feature coordinates and a real worker perceptron updates the decision line. The teacher is one intact image with subtle movement. Natural human task animations and the Spam SMS main lesson are not implemented.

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
- Mango sprites, actual feature positions, learned line movement and real errors/epochs; a compact workspace with Weights, Examples, Test and Samjho tabs.
- Roman Urdu topic notes, natural Priti section narration and event-selected spoken correct/wrong explanations during guided simulation. Actual before/after values appear live on the board. Full arbitrary-number speech remains an unfinished experiment under `experiments/audio/`.
- Student edits through the same model port as autopilot; predictions and retraining on the changed state.
- Urdu text and RTL layout with unmirrored canvas, bundled Nunito and Noto Nastaliq Urdu.
- FastAPI scaffold, exact model comparison tools, scene schema, content/style checks, tests, GitHub CI, Tauri source and Windows release workflow.

## Scope and remaining verification

Lesson 3.1's main Spam SMS lesson, Lesson 3.2 training/testing splits, Lesson 3.3 unsupervised learning, other chapters, quizzes at topic/lesson/chapter levels, final art, webcam datasets and image training remain planned. `archive/legacy-prototype/` preserves an earlier experiment and is not the active app.

Read [architecture](docs/architecture.md), [commands](docs/director-commands.md), [decisions](docs/decisions.md), [handoffs](docs/handoffs.md), and [workspace checks](docs/compact-workspace.md). Native Urdu/voice review, installer build and target lab-PC checks remain pending.

## Asset intake

Exact prompts, filenames and checks are in `docs/handoffs.md`. Drop results in `content/_inbox/`. Run `python tools/intake.py` for identification and technical inspection. No artwork is silently approved or marked integrated.

## Team

- Muhammad Majid Ali (FA23-BAI-045): visual learning engine, simulations, dataset builder and training workspace.
- Khuzaima Ishtiaq (FA23-BAI-029): AI tools guide, quiz system, progress guidance and final project workspace.
- Supervisor: Dr. Jamal Hussain Shah, COMSATS University Islamabad, Wah Campus.
