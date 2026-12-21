# Assessment attempt policy for Chapters 1–4

Status: implementation scope authorized by Majid's locked-SRDS continuation, 26 November 2026.
Owner: Majid. Lock: builder:majid. Paths: packages/quiz/src and packages/quiz/tests; desktop assessment adapters after their lesson pass.

Implement pure, immutable attempt functions before connecting chapter screens. Preserve the existing quiz exports and tests. No storage, unlock writes, clocks, browser APIs or new shared event types inside Quiz. Existing MCQ bank shapes remain unchanged; the mixed-format contract question remains on PR #18.

Requirements: up to three scored chapter attempts; a fourth completion attempt after three failures; a pass remains passed; unlimited untimed practice without chapter pass. Record response changes with supplied timestamps. Reject invalid responses and changing a submitted/expired attempt. Submit once, including recorded partial responses at the original deadline. Preserve actual marks separately from completion-based 70% credit. Restoring the immutable session must preserve its original start/deadline.

Select a seeded sample by declared concept/difficulty quotas. Prefer unused items for each quota before allowing a repeat, preserving coverage and difficulty. Report how many selected items are fresh and whether the one-third replacement target was possible. Do not silently claim an undersized bank meets that target. Reject empty/invalid banks and impossible quotas.

Tests: deterministic selection without source mutation; fresh-first replacement; quota preservation; invalid bank; scored/practice boundaries; edit history; deadline recovery and partial submission; duplicate submission; completion credit vs actual marks; unavailable fifth scored attempt. Run existing/new quiz tests, all module tests, lint, typecheck, build, contracts and P0/contracts/player acceptance. This module work is not a claim that chapter UI or Progress integration is complete.
