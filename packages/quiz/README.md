# packages/quiz

- **Owner:** Majid
- **What:** Quiz and Level System: scoring and the 70% gate
- **Inside:** `src/` contains pure quiz policy; `tests/` contains its regression tests; `package.json` declares commands and exports.
- **Status:** MCQ scoring is connected to the Chapter 1 preview. The locked-SRDS attempt policy is implemented separately and awaits chapter screen integration. Mixed-format shared contracts and full Progress integration remain pending.

## Find the code

- `src/index.ts`: existing MCQ bank/attempt types, seeded option shuffle, answer edits, scoring and contract-compatible submission events.
- `src/assessment-policy.ts`: concept/difficulty sampling, fresh-item preference, immutable response-change history, original deadlines, three scored attempts and a fourth completion attempt. It receives time/history from its caller and does not access storage or write unlocks.
- `tests/quiz.test.ts`: existing MCQ regression checks, unchanged.
- `tests/assessment-policy.test.ts`: locked-SRDS policy scenarios, including partial timeout and completion credit versus actual marks.

Run `npm run test --workspace @learnai/quiz` and `npm run typecheck --workspace @learnai/quiz`. Lesson/chapter question data stays in `content/chapters/`; app presentation adapters stay in `apps/desktop/src/features/<chapter>/quiz/`.
