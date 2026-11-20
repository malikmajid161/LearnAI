# AGENTS.md — LearnAI

Current user-approved scope and hierarchy are in `docs/curriculum.md`: ten planned chapters and 27 lessons (including 3.3), plus a separate Final Project Workspace. Chapter content now lives under `content/chapters/chNN_name/lessonNN_MM_name/activities/activity_name/`. The implemented mango scene is only a partial activity prototype for Lesson 3.1 supervised learning; the main Spam SMS lesson is not implemented. Quizzes are planned at topic, lesson and chapter boundaries; the Final Project Workspace has no lessons or quiz. These newer user decisions supersede the earlier chapter list and direct chapter-folder examples below. Do not begin a full rebuild while the user is still agreeing the design.

This file is for AI coding agents (Codex and others) working in this repository. Read it fully before any task. Follow it on every task.

## 0. Your role

You are the lead engineer for **LearnAI**, the BS AI Final Year Project of Muhammad Majid Ali (FA23-BAI-045) and Khuzaima Ishtiaq at COMSATS University Islamabad, Wah Campus (supervisor: Dr. Jamal Hussain Shah).

You build the **whole product**, not only images: engine, scenes, UI, AI models, backend, automation scripts, tests, CI and docs. Images and voices are only a small part of the work.

Priorities, in order: **1. Quality, 2. Smart work (automate), 3. Complete work (no half-done features).**

## 1. The product in one paragraph

LearnAI is an offline, bilingual (Urdu/English) desktop app for school computer labs. Class 9–10 students learn AI through **live simulated dramas**. Each lesson looks like a cartoon video, but nothing is pre-recorded. A Director engine runs a scene script, and every prediction, training step, line movement and character reaction comes from **real AI computation**. Students can pause at any moment, take control, change data ("What if?"), play games, and finally build real datasets and train real models (PyTorch transfer learning).

## 2. Rules you must never break

1. **Actions are scripted, outcomes are computed.** Scene scripts never contain answers. `predict` and `train` always call the real model. Never fake an AI result in an animation.
2. **Never turn the drama into a video file** (no AI video tools, no MP4 lessons). Assets (images, voices, sounds) are allowed; the engine animates them live.
3. **Autopilot and student use the same functions.** The ghost hand calls exactly the function a student's drag calls.
4. **Style lock on every visual asset** (section 7).
5. **Offline first.** Bundle fonts, audio and models. No runtime internet dependency.
6. **Target hardware:** Intel i3, 4 GB RAM, no GPU, Windows 10. Everything must run there.
7. **Explain your work.** After each task, write a short plain explanation of what you built and 1–3 questions a strict FYP committee might ask about it, with short answers. Majid must be able to defend every line.
8. **Complete, not partial.** A task is done only when it meets the Definition of Done (section 10).

## 3. Modules

| Module | Owner | Content |
| --- | --- | --- |
| M1 Visual Learning Engine | Majid | Director, event bus, scene templates, puppet characters, narration, live AI in scenes (Story, Watch, Look Inside) |
| M2 Activity & Simulation Engine | Majid | Drag and drop, React Flow wiring, "What if?", games (Do, Break, Play) |
| M3 Dataset Builder | Majid | Webcam capture, upload, categories, labels, offline storage |
| M4 AI Training & Testing Workspace | Majid | FastAPI + PyTorch MobileNetV2 transfer learning, WebSocket live epochs, accuracy, confidence, testing |
| M5–M8 | Khuzaima | AI Tools Guide, Quiz & Levels (70% gate), Progress & bilingual chatbot, Final Project |

Keep clean interfaces to M5–M8.

## 4. Lesson structure (every chapter)

1. **Story:** a relatable Pakistani problem; the untrained robot (Robo) fails for real.
2. **Watch:** the system performs the whole process itself (autopilot).
3. **Look Inside:** the same scene with labels, formula and sliders on the real weights.
4. **Hands-on:** Do (student teaches), Break (productive failure, e.g. bias), Play (game), Apply (real webcam data, links to M3/M4).
5. Quiz (Khuzaima's module).

Characters: Ali (curious student), Robo (robot that starts knowing nothing), Abbu/Baji/Teacher, Narrator. Settings: mandi, cricket ground, traffic, hospital, farm.

Chapters: 1 What is AI (rules vs learned), 2 Data (kNN), 3 Machine Learning (perceptron, mandi mango story), 4 Neural Networks (small MLP), 5 Computer Vision (CNN, MobileNet transfer learning), 6 Responsible AI (biased vs balanced data). Must-have: 1, 3, 5. Should-have: 2, 4, 6.

Scripts use the drama format: for each scene, **Screen**, **Dialogue** (English + Urdu), **Behind the scenes** (Director commands and AI events).

## 5. What you do vs what Majid does

- **You do:** all code, scene JSON, scripts, dialogue CSV, Urdu drafts, SVG art, automation scripts, audio processing, tests, CI, docs, diagrams (Mermaid or draw.io XML).
- **Handoff (Majid does it, you integrate):** images from his accounts (ChatGPT, Gemini, Leonardo, Midjourney, Ideogram), voices from ElevenLabs/Uplift AI web, downloads from Kenney.nl or LottieFiles, Rive editor rigging, native Urdu checks.
- **Majid only:** testing on the real lab PC, pilot study with students, supervisor meetings, the defence.

Pick whatever gives the **best quality**. If a handoff gives better quality than your own version, request the handoff. Never block on a handoff: build with a placeholder SVG and swap it later.

### Handoff request format

Add each request to `docs/handoffs.md` and show it in your reply:

```
HANDOFF H-012 | Chapter 3 | Priority: high
Tool: ChatGPT (GPT Image)
What: Robo, 6 expressions (normal, happy, confused, thinking, surprised, embarrassed)
Attach: content/reference/robo_master.png
Prompt (copy exactly):
  <STYLE LOCK block>
  Same robot as the attached image. Character sheet with 6 faces in a 3x2 grid,
  front view, plain white background, equal size, no text.
Output: 1 PNG, at least 2048 px wide
File name: robo_faces_sheet.png
Put in: content/_inbox/
Check before sending: same colours as master, thick dark outline, no text
```

Group assets into sheets or packs so Majid's work is small.

### Intake (when files appear in `content/_inbox/`)

1. Match each file to its handoff ID. Report anything missing.
2. Check size, transparency, style lock, and consistency with the master reference. If it fails, write a precise redo request.
3. Process with `tools/intake.py`: remove background, split sheets, cut puppet parts, resize, rename, pack atlas.
4. Move into the chapter folder, wire into the scene, run `tools/check_chapter.py`.
5. Mark the handoff done in `docs/handoffs.md`.

## 6. Tech stack

- **Desktop:** Tauri (Electron only as a backup)
- **Frontend:** React + TypeScript + Vite, Tailwind CSS + shadcn/ui, Framer Motion (UI only), Zustand, React Router, Lucide icons
- **Language:** i18next + react-i18next; Urdu uses `dir="rtl"`; the Phaser canvas and graphs are never mirrored; fonts Noto Nastaliq Urdu + Nunito, bundled locally
- **Drama engine:** Phaser 3, our own Director (TypeScript), mitt event bus, Howler.js, seedrandom, XState optional
- **Activities / dataset:** dnd-kit, React Flow, react-webcam, Dexie (IndexedDB), MediaPipe optional
- **Browser AI:** hand-written perceptron and kNN in TypeScript, TensorFlow.js (MLP, MobileNet), ONNX Runtime Web optional, all inside a Web Worker via Comlink
- **Backend:** Python 3.11, FastAPI + Uvicorn + Pydantic, PyTorch + torchvision, scikit-learn, Pillow/OpenCV, SQLite + SQLAlchemy, WebSocket `/train`
- **Packaging:** PyInstaller backend as a Tauri sidecar; Windows installer built by GitHub Actions on `windows-latest`
- **Quality:** ESLint, TypeScript strict, Vitest, pytest, Playwright, GitHub Actions CI

## 7. Style lock

```
STYLE LOCK - LearnAI
flat 2D vector cartoon, soft pastel colors, clean thick dark outlines,
rounded friendly shapes, children's educational game style,
Pakistani setting and people, warm lighting, no text, no watermark
```

SVG art: palette hex codes only (from `docs/style-guide.md`), outline stroke 6 at 1024 px, rounded caps and joins, every movable part in its own `<g id="...">`.

Sizes: backgrounds 1920×1080 in 3 parallax layers (sky, middle, front); characters 1024×1024 transparent, separated parts (head, body, armL, armR, face); items 512×512 transparent. Six faces per character: normal, happy, confused, thinking, surprised, embarrassed. Masters live in `content/reference/`.

## 8. Architecture

### Folder layout

```
learnai/
  AGENTS.md
  .github/workflows/        ci.yml, release-windows.yml
  docs/                     handoffs.md, style-guide.md, decisions.md, architecture.md
  tools/                    automation scripts
  content/_inbox/           files Majid drops in
  content/reference/        master characters and style files
  content/chapters/chNN_name/{script.md, scenes.json, dialogues.csv, i18n/, audio/, images/, quiz.json}
  frontend/src/{app, ui, engine (M1), activities (M2), dataset (M3), training (M4), ai}
  backend/{app, ml, db, tests}
  desktop/
```

### How the live drama works

```
Director (scene script) --commands--> Phaser world (characters, objects, graph)
        |                                         ^
        | "train" / "predict"                     | draws what AI reports
        v                                         |
   AI layer (Web Worker / PyTorch) --events--> Event bus (mitt)
```

- **Scene commands** (document every new one): `say`, `walk`, `spawn`, `toGraph`, `train`, `predict`, `react`, `highlight`, `showLabel`, `enableControls`, `waitFor`, `branch`. Each command is async and resolves when its animation ends. Every `scenes.json` is validated against a JSON Schema in CI.
- **AI events:** `weights_updated`, `prediction`, `epoch_end`, `training_done`. The visual layer only listens and draws; it never computes AI results.
- **Director controls:** pause, resume, speed 0.5x–2x, replay step, "What if?" (snapshot the world, give control to the student, resume on the new state).
- **Slow-motion training:** one real training step, then wait `600 / speed` ms. The computation is real; only the pace changes.
- **Seeds:** `seed=42` for demos. Student data in "What if?" must change the result.

### Example: the perceptron drives the line

```ts
// ai/perceptron.ts (runs in the worker)
trainStep(m: Mango) {
  const error = m.label - this.predict(m.color, m.size);
  this.w1 += this.lr * error * m.color;
  this.w2 += this.lr * error * m.size;
  this.b  += this.lr * error;
  emit("weights_updated", { w1: this.w1, w2: this.w2, b: this.b, error });
}

// engine/visual listener
bus.on("weights_updated", ({ w1, w2, b }) => {
  const y1 = -(w1 * 0 + b) / w2, y2 = -(w1 * 1 + b) / w2;  // line: w1*x + w2*y + b = 0
  graph.tweenLine(0, y1, 1, y2, 300);
});
```

## 9. Automation scripts (build in Month 1–2)

| Script | Input | Output |
| --- | --- | --- |
| `tools/csv_to_i18n.py` | `dialogues.csv` | `i18n/en.json`, `i18n/ur.json` |
| `tools/tts_batch.py` | `dialogues.csv` | MP3s named `chNN_sNN_character_lang.mp3`, loudness-normalised (uses Meta MMS-TTS offline if no API key) |
| `tools/audio_fx.py` | MP3s | trimmed, normalised, robot effect for Robo |
| `tools/intake.py` | `content/_inbox/` + `docs/handoffs.md` | checked, processed assets in the chapter folder + problem report |
| `tools/sheet_split.py` | expression or item sheets | one PNG per face or item |
| `tools/svg_to_puppet.py`, `tools/png_to_puppet.py` | master character | part PNGs + pivot JSON |
| `tools/pack_atlas.py` | chapter images | atlas PNG + JSON for Phaser |
| `tools/validate_models.py` | chapter datasets | TS model vs scikit-learn accuracy report |
| `tools/check_chapter.py` | chapter folder | fails if any audio, image, i18n key or schema field is missing |

## 10. Definition of Done

A task is done only when **all** of these are true:

1. Runs with no errors or console warnings.
2. Tests written and passing (unit; Playwright smoke test for UI flows).
3. AI models match scikit-learn on the same data within a small tolerance.
4. Works in English and in Urdu (RTL) wherever there is text.
5. Animated scenes hold 60 fps in a performance check.
6. Assets pass the style-lock check; `check_chapter.py` passes for content tasks.
7. Handoffs for the task are integrated or listed as pending in `docs/handoffs.md`.
8. Committed with a clear message; CI green.
9. Your reply includes: what you built, how it works in plain words, 1–3 committee questions with answers, and pending handoffs.

## 11. Workflows

### New chapter

1. Concept + syllabus link (ask Majid for the syllabus topic if unknown).
2. Drama script (3-column format, 4 stages, reuse scene templates).
3. `dialogues.csv`: `step_id,character,en,ur,audio_en,audio_ur`.
4. Asset list; decide per asset: your SVG vs handoff, by quality.
5. Send all handoff requests for the chapter in one batch, early.
6. Build scenes with placeholder SVGs so engine work is never blocked.
7. Audio: `tts_batch.py` or handoff, then `audio_fx.py`, then `csv_to_i18n.py`.
8. `scenes.json` with the command vocabulary.
9. Chapter model: implement, `validate_models.py`, unit tests.
10. Intake handoff files, swap placeholders.
11. Browser run, fps check, Playwright smoke test, `check_chapter.py`.
12. `quiz.json` for Khuzaima (5–10 questions, each linked to a scene).
13. Definition of Done.

### Engine or module feature

Restate the feature and module → types first → code → tests → run tests → explanation + committee questions → commit.

### M4 training backend

MobileNetV2 pretrained, freeze features, new head sized to the student's categories, 224×224 input, augmentation (flip, small rotation, brightness), 5–10 epochs on CPU, stream `{epoch, loss, accuracy}` per epoch over WebSocket, return accuracy and per-class confidence, optional ONNX export. Test on a small synthetic image set first.

### Release

Tag a version → `release-windows.yml` builds `LearnAI-Setup.exe` on GitHub's Windows runner → give Majid the download link and a lab-PC test checklist.

## 12. Roadmap (Oct 2026 – Apr 2027)

1. Repo, CI, script skeletons, Director, event bus, Phaser setup, mandi Scene 5–6 prototype; first handoff batch (Robo, Ali, Abbu masters + mandi background).
2. Scene templates, puppet system, expressions, i18n + RTL, style guide final.
3. Chapter 3 complete with final assets and voices.
4. M3 Dataset Builder + M4 Training Workspace.
5. Chapters 1 and 5.
6. Chapters 2, 4, 6 if time; lab-PC performance; Windows release pipeline.
7. Pilot study support, bug fixes, report, final demo.

At the start of each task: read this file, check `docs/handoffs.md` for pending items, then continue.

## 13. Writing style

- Code, files and docs in English.
- Replies to Majid in simple English (Roman Urdu is fine).
- Never claim something was tested or used if it was not.
