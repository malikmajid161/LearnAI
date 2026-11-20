# Open decisions

Work that depends on an open decision does not start. Each row has a **proposed default** so a quick yes keeps things moving. A decision is only made when a human owner confirms it in `decisions/`.

| # | Decision | Blocks | Proposed default | Who decides |
|---|---|---|---|---|
| D1 | Where training runs: on the lab PC or on the server | Training service | On the server, small models, because the lab PCs are weak (needs D21) | Majid |
| D2 | Allowed models for scratch and fine-tune; settings ranges | Training API | One small CNN for scratch; a small pre-trained model for fine-tune; few epochs | Majid |
| D3 | Urdu narration: text-to-speech (test several) or recorded voice | First scene | Test 3 engines on one paragraph; listen; choose | Majid |
| D4 | Real deadline (5 or 7 months) and next committee checkpoint | All planning | Ask the supervisor this week | Majid |
| D5 | Confirm the module split and boundary rulings (`ownership.md`) | First pull request | As in `ownership.md` | Both |
| D6 | Measurable success criteria for the committee | Defence | The draft in `project.md` | Both + supervisor |
| D7 | Quiz: topic, lesson and chapter levels; Medium/High/Final tags; pass rule per level; retry limit and cooldown; gating at lesson or chapter level | Quiz, Progress | Lesson quiz at the end of each lesson (practice, tracked). Chapter quiz at 70% gates the next chapter. Retry after a short cooldown | Both |
| D8 | Chatbot and text/image generation: API or local; offline fallback; who holds keys | Tools Guide, chatbot | Local rule-and-retrieval chatbot offline; optional API demos only when internet exists; keys server-side | Both |
| D9 | Accounts (`access-and-dashboards.md`): teacher login, class code as the way into registration, password rules, teacher password recovery | First pull request | Teacher ID and password; class code for registration; the teacher resets student passwords | Majid |
| D10 | Confirm the stack (`architecture.md`) | First pull request | As proposed | Both |
| D11 | Who reviews Urdu content for accuracy | Content | A native-speaking teacher or the supervisor's contact | Majid |
| D12 | GitHub: who administers, who merges, branch protection on `main`, add Khuzaima as collaborator, how each Builder runs (local or cloud) | Day one | Majid administers; each owner merges their own path; protect `main` now | Both |
| D13 | How the final exam project is assessed: rubric, who grades, required to complete the course | Final Project Workspace | Rubric graded by the teacher with automatic metrics as evidence | Both |
| D14 | Teacher dashboard scope: which results, class vs student views, export | Teacher dashboard | Scores, attempts, time, weak concepts, unlock log; CSV export optional | Khuzaima |
| D15 | Where student progress lives | Progress, access, dashboards | Resolved by Majid on 2026-11-20: on a server. What runs on it is D21 | Majid |
| D16 | How a student logs in | Access, student dashboard | Resolved by Majid on 2026-11-20: own student ID and password, set at first registration | Majid |
| D17 | Stage technology (SVG vs canvas/game engine) and character art style and pipeline | Player, stage, Lesson 1.1 | SVG rig; style decided after a one-scene test | Majid |
| D18 | How Khuzaima asks the Planner for specs, and who reviews them | All Khuzaima specs | Issue or pull request comment, spec approved by Khuzaima | Both |
| D19 | The lesson split between the two members (`ownership.md`) | Phase 2 | As in `ownership.md` | Both |
| D20 | Confirm 27 lessons (including 3.3) and tell the supervisor | Committee resubmission | Confirm and note to Dr. Jamal | Both |
| D21 | What runs on the server and where it is hosted (school server or hosted service); what happens when the link is down | Progress, access, training, chatbot, privacy | Accounts, progress and results first; the rest decided later by Majid and Khuzaima | Both |
| D22 | Which chapters or lessons use the internet, and for what | Lesson specs, Chapters 8-9 | Only chatbot and generative AI lessons; everything else works without it | Both |
| D23 | How the app is delivered: web app on the server, desktop app, or both | Tooling, stack, install | One web codebase served from the server, with an optional desktop shell around the same code; progress events queue if the link drops | Both |

## Order to decide

1. **Before anything is built:** D12, D5, D10, D23, D21, D17, D7.
2. **Before Lesson 1.1 is built:** D3, D17 (art), D9.
3. **Before Phase 4:** D1, D2.
4. **Before Phase 5:** D8.
5. **Before the defence:** D4, D6, D13, D20.
