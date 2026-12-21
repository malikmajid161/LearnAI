# Chapter 1 quiz result

Status: built; owner and independent review pending.

- Added 20 bilingual scenario MCQs, seeded reshuffling, review and explanations.
- Retained exact 70% threshold; only Progress may write unlocks.
- Added anonymous previous/best browser-preview marks and percentage.
- Added shared Learning/Activity/Quiz navigation and in-session answer restoration.
- Fixed activity next-object flow without skipping model-based completion rules.
- Added three bilingual reasoning tasks: sequencing, matching and error repair.
- Practice supports drag/drop and click/keyboard placement, feedback and retry.
- Practice is unscored; the scored bank is still MCQ, not a mixed-format gate.
- Chatbot is not implemented. C1-chatbot-handoff.md proposes Khuzaima's task,
  retrieval behaviour, shared integration and scored-assessment lockout.

## Verification

- Desktop tests: 32 passed; quiz engine: 2 passed.
- Desktop typecheck, repository lint and contract validation passed.
- P0-02: 13 passed; P1-contracts-01: 9 passed; P1-player-01: 10 passed.
- Desktop production build passed; main JS chunk warns above 500 kB.
- Browser verified human-learning sequencing and correct feedback via clicks.
- Typecheck initially exposed optional JSON key types; corrected signatures and reran.
- Physical drag/touch and target lab hardware performance not manually tested.
- Remote CI results must be checked after push; no green CI claim made here.

## Review questions

- Does practice award marks? No; only submitted quiz answers are scored.
- Does passing unlock a chapter here? No; Progress owns that integration.
- Is chatbot ready? No; its owner must approve and implement the handoff spec.
