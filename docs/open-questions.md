# Open decisions

Work that depends on an open decision does not start. Each row has a **proposed default** so a quick yes keeps things moving. A decision is only made when a human owner confirms it in `decisions/`.

| # | Decision | Blocks | Proposed default | Who decides |
|---|---|---|---|---|
| D1 | Where training runs: on the lab PC (offline) or on the server when online | Training service | On the lab PC, small models, because the app must work offline | Majid |
| D2 | Allowed models for scratch and fine-tune; settings ranges | Training API | One small CNN for scratch; a small pre-trained model for fine-tune; few epochs | Majid |
| D3 | Urdu narration: text-to-speech (test several) or recorded voice | First scene | Test 3 engines on one paragraph; listen; choose | Majid |
| D4 | Real deadline (5 or 7 months) and next committee checkpoint | All planning | Ask the supervisor this week | Majid |
| D5 | Confirm the module split and boundary rulings (`ownership.md`) | First pull request | Module split approved by Majid on 2026-11-21 (four proposal modules each). Lessons are not split by chapter: every lesson has a scene part (Majid) and an activity part (Khuzaima) | Both |
| D6 | Measurable success criteria for the committee | Defence | The draft in `project.md` | Both + supervisor |
| D7 | Quiz: topic, lesson and chapter levels; Medium/High/Final tags; pass rule per level; retry limit and cooldown; gating at lesson or chapter level | Quiz, Progress | Resolved by Majid on 2026-11-21: lesson quizzes are practice (tracked, no gate); the chapter quiz at 70% gates the next chapter; unlimited retries with the questions reshuffled. The Medium/High/Final tags stay open and are not needed for Slice 1 | Both |
| D8 | Chatbot and text/image generation: API or local; offline fallback; who holds keys | Tools Guide, chatbot | Local rule-and-retrieval chatbot offline; optional API demos only when internet exists; keys server-side | Both |
| D9 | Accounts (`access-and-dashboards.md`): teacher login, class code as the way into registration, password rules, teacher password recovery | First pull request | Teacher ID and password; class code for registration; the teacher resets student passwords | Majid |
| D10 | Confirm the stack (`architecture.md`) | First pull request | Resolved by Majid on 2026-11-21: TypeScript, React and Vite frontend; Tauri desktop app; Python (FastAPI, PyTorch, scikit-learn) for training; SQLite local store. Still open: how the Python training service ships inside the Tauri app on a lab PC | Both |
| D11 | Who reviews Urdu content for accuracy | Content | A native-speaking teacher or the supervisor's contact | Majid |
| D12 | GitHub: who administers, who merges, branch protection on `main`, add Khuzaima as collaborator, how each Builder runs (local or cloud) | Day one | Majid administers; each owner merges their own path; protect `main` now | Both |
| D13 | How the final exam project is assessed: rubric, who grades, required to complete the course | Final Project Workspace | Rubric graded by the teacher with automatic metrics as evidence | Both |
| D14 | Teacher dashboard scope: which results, class vs student views, export | Teacher dashboard | Scores, attempts, time, weak concepts, unlock log; CSV export optional | Khuzaima |
| D15 | Where student progress lives | Progress, access, dashboards | Resolved by Majid on 2026-11-20: on each PC and also on a server (offline first, then sync). Rules in `architecture.md` section 3a | Majid |
| D16 | How a student logs in | Access, student dashboard | Resolved by Majid on 2026-11-20: own student ID and password, set at first registration | Majid |
| D17 | Stage technology (SVG vs canvas/game engine) and character art style and pipeline | Player, stage, Lesson 1.1 | Style direction by Majid on 2026-11-21: simple flat 2D characters that carry out their actions on their own, smoothly, as in a puzzle game where small workers follow a queue of steps. Original characters only. Technology not chosen by Majid: SVG rig stays the default until a one-scene test on a lab PC | Majid |
| D18 | How Khuzaima asks the Planner for specs, and who reviews them | All Khuzaima specs | Resolved by Majid on 2026-11-21: both members use the same Planner in their own sessions; Majid is team lead and does the initial planning; Khuzaima approves specs for his paths | Majid |
| D19 | The lesson split between the two members (`ownership.md`) | Phase 2 | Resolved by Majid on 2026-11-21: no split by chapter. Both members work on every chapter; each lesson has a scene part (Majid) and an activity part (Khuzaima) | Both |
| D20 | The 27-lesson split (including 3.3) is our plan. The accepted proposal (revision 1, 2026-11-19) gives no lesson count, so nothing is violated. Decide whether to tell the supervisor anyway, with the language wording (Roman Urdu captions) | Before the defence | Optional note to Dr. Jamal; no longer blocks anything | Both |
| D21 | What the server does beyond storing and syncing data (lesson updates, training, chatbot), where it is hosted, who keeps it running | Sync, training, chatbot, privacy | Sync and the teacher's whole-class view first; the rest decided later by Majid and Khuzaima | Both |
| D22 | Which chapters or lessons use the internet, and for what | Lesson specs, Chapters 8-9 | Only chatbot and generative AI lessons; everything else works without it | Both |
| D23 | How the app is delivered | Tooling, stack, install | Resolved by Majid on 2026-11-20: a desktop app that works offline and syncs to the server | Majid |
| D24 | Sync rules: how an ID clash is resolved, merge rules, how often to sync, how an account moves to another PC | Sync, access | Append-only events with unique ids; the server merges; an ID clash is resolved at sync | Khuzaima |

## Order to decide

1. **Before anything is built:** D12, D5, D10, D17, D7.
2. **Before Lesson 1.1 is built:** D3, D17 (art), D9.
3. **Before Phase 4:** D1, D2.
4. **Before Phase 5:** D8.
5. **Before the defence:** D4, D6, D13, D20.
6. **Deferred until Phase S:** D9, D14, D21, D22, D24 (accounts, dashboards, sync, the server, internet use).
