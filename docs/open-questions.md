# Open decisions

Work that depends on an open decision does not start. Each row has a **proposed default** so a quick yes keeps things moving. A decision is only made when a human owner confirms it in `decisions/`.

| # | Decision | Blocks | Proposed default | Who decides |
|---|---|---|---|---|
| D1 | Where training runs: lab PCs (offline), one school server, or cloud | Training service | Runs on the lab PC itself, small models | Majid |
| D2 | Allowed models for scratch and fine-tune; settings ranges | Training API | One small CNN for scratch; a small pre-trained model for fine-tune; few epochs | Majid |
| D3 | Urdu narration: text-to-speech (test several) or recorded voice | First scene | Test 3 engines on one paragraph; listen; choose | Majid |
| D4 | Real deadline (5 or 7 months) and next committee checkpoint | All planning | Ask the supervisor this week | Majid |
| D5 | Confirm the module split and boundary rulings (`ownership.md`) | First pull request | As in `ownership.md` | Both |
| D6 | Measurable success criteria for the committee | Defence | The draft in `project.md` | Both + supervisor |
| D7 | Quiz: topic, lesson and chapter levels; Medium/High/Final tags; pass rule per level; retry limit and cooldown; gating at lesson or chapter level | Quiz, Progress | Lesson quiz at the end of each lesson (practice, tracked). Chapter quiz at 70% gates the next chapter. Retry after a short cooldown | Both |
| D8 | Chatbot and text/image generation: API or local; offline fallback; who holds keys | Tools Guide, chatbot | Local rule-and-retrieval chatbot offline; optional API demos only when internet exists; keys server-side | Both |
| D9 | Access codes (`access-and-dashboards.md`): format, forgotten teacher code, database | First pull request | As written there; recovery file kept by the school | Khuzaima |
| D10 | Confirm the stack (`architecture.md`) | First pull request | As proposed | Both |
| D11 | Who reviews Urdu content for accuracy | Content | A native-speaking teacher or the supervisor's contact | Majid |
| D12 | GitHub: who administers, who merges, branch protection on `main`, add Khuzaima as collaborator, how each Builder runs (local or cloud) | Day one | Majid administers; each owner merges their own path; protect `main` now | Both |
| D13 | How the final exam project is assessed: rubric, who grades, required to complete the course | Final Project Workspace | Rubric graded by the teacher with automatic metrics as evidence | Both |
| D14 | Teacher dashboard scope: which results, class vs student views, export | Teacher dashboard | Scores, attempts, time, weak concepts, unlock log; CSV export optional | Khuzaima |
| D15 | Where student progress lives across many lab PCs (lab server, per-PC with export) | Progress, access, both dashboards | Option A (one lab server on the local network), behind one interface | Both |
| D16 | How a returning student identifies themselves: personal student code (proposed) or class code plus name | Access, student dashboard | Personal student code | Khuzaima |
| D17 | Stage technology (SVG vs canvas/game engine) and character art style and pipeline | Player, stage, Lesson 1.1 | SVG rig; style decided after a one-scene test | Majid |
| D18 | How Khuzaima asks the Planner for specs, and who reviews them | All Khuzaima specs | Issue or pull request comment, spec approved by Khuzaima | Both |
| D19 | The lesson split between the two members (`ownership.md`) | Phase 2 | As in `ownership.md` | Both |
| D20 | Confirm 27 lessons (including 3.3) and tell the supervisor | Committee resubmission | Confirm and note to Dr. Jamal | Both |

## Order to decide

1. **Before anything is built:** D12, D5, D10, D17, D7, D15, D16.
2. **Before Lesson 1.1 is built:** D3, D17 (art), D9.
3. **Before Phase 4:** D1, D2.
4. **Before Phase 5:** D8.
5. **Before the defence:** D4, D6, D13, D20.
