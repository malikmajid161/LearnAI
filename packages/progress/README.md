# packages/progress

- **Owner:** Khuzaima
- **What:** Progress and Guidance System: progress, unlock state, bilingual chatbot
- **Inside (when built):** `README.md`, `src/` (code), `tests/`, `package.json`
- **Status:** local guidance implemented under `plans/C1-guidance-01.spec.md`;
  progress storage, unlocks, accounts and sync are not implemented here yet.

`src/guidance.ts` exports a pure curated-retrieval function through
`@learnai/progress/guidance`. It receives chapter-scoped entries and a request;
it returns a hint, an expandable explanation and source ID, or an explicit
unknown/assessment-blocked result. It makes no network or storage calls.

Chapter content stays in `content/chapters/<chapter>/chatbot/knowledge.json`;
the desktop panel owns UI and route-based assessment lockout. Scored answers
are never indexed. Majid temporarily delegated this implementation; permanent
ownership remains Khuzaima's. Coordinate the task handoff before editing.
