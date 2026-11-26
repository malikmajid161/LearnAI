# Chapters 3–4 live lesson delivery

Status: owner-authorized build-first continuation, 26 November 2026.
Owner: Majid. Lock: builder:majid. Branch/PR: build/cleanup-01 / #18.
Paths: desktop guided-learning scene/quiz adapters; packages/stage renderer as necessary; six lesson scene/text/assets/quiz folders and chapter quiz banks. No Khuzaima provider features. No contracts edits.

Use the six scenarios already published in plans/content-plan.md: sports-store ball measurements for supervised learning and held-out tests; library-book measurements for clustering; fruit inspection for accuracy/error types; garden watering for complexity. Do not use spam. Each lesson has eight narrated sections: everyday problem, measurements, simple method, one technical step, inspect the result, change one setting, explain limitations and activity handoff. Complete bilingual narration scripts live in lesson content before renderer changes. Every term has a simple first explanation.

Live scene calculations: deterministic perceptron updates, seeded disjoint split with 1-nearest-neighbour classification, bounded k-means, confusion counts from real reference/prediction pairs, and k-nearest-neighbour regression with separate training/validation/test records. The technical scene and scene What-if controls call the same pure calculation functions. Never script a prediction, loss or accuracy. Show actual current inputs with computed metrics. Keep illustrative feature measurement and trained camera-model limits explicit.

Presentation: consistent purple/teal neutral palette, fixed readable text contrast, 8-based spacing, responsive layout and no overlaying controls. Charts remain LTR. Teacher and Robo guide attention using clock-driven SVG actions; scene animation pauses/seeks with narration. Explain the plot axes before a point appears. A sentence-caption band and expanded explanation remain distinct. English audio may be generated from exact original scripts with the existing offline authoring tools; Urdu uses the approved source only when generated and reviewed. Missing audio uses an explicit captions path and defect record, not silent substitution or falsely claimed natural narration.

Quiz is practical: scenario sorting/ordering/interpretation and questions with keyboard equivalents. Chapter assessments use the existing internal tested attempt policy without inventing shared contracts or persistence. English chapter assessment wording and 70% pass events; Quiz never writes unlock state. A Progress provider is required for durable ordering/permissions. Preserve existing preview access until that integration exists and disclose it; do not create a replacement Progress feature.

Each lesson also receives canonical scene.json, strings.json and quiz.json compatible with existing schemas. Rich scene presentation settings and practical task data are separate internal content JSON, not a changed contract. Exact activity widget names/outcome IDs remain pending shared approval; expose a clear handoff placeholder without computed fake outcomes.

Read-level research before this chapter drafting: repeated official Grade IX/X textbook search on 26 November; use the already inspected NBF Grade 9 introductory and STBB Grade 10 step/algorithm samples only to calibrate vocabulary. Use visible familiar examples and short procedural explanations; copy no text or illustrations.

After constructing all four chapters, run all module suites/lint/typecheck/build/contracts/acceptance, compare calculation outputs with references, then verify every lesson's English/Urdu controls, captions, audio, practical quiz, navigation and error output. Native run and target hardware remain separate evidence. Mark lesson build states honestly; no finalization with missing provider integration.

## Amendment 1: stale route and card-count assertions (Planner, unconfirmed until Majid confirms in the PR)

Reason: `plans/cleanup-01.spec.md` step 1 says "Preserve all existing tests unchanged", but Chapters 3-4 are now built and two older assertions describe the repo before they existed. CI on 9528dd4 fails only on these two (desktop vitest, 2 failed, 68 passed).

Majid asked in chat to remove these conflicts. This amendment records that approval for exactly these edits and nothing else:

1. `apps/desktop/tests/chapter-two.test.tsx`: `readPage("#/lesson/3.1")` is expected to be `"guided-course"` (was `"home"`). Add `readPage("#/lesson/5.1")` expected `"home"`, so an absent chapter is still checked. Rename the test title from "absent Chapter 3" to "absent Chapter 5".
2. `apps/desktop/tests/navigation.test.ts`: the "Coming soon" count is 6 (was 8).

Rules: change expected values only. Do not delete, skip or weaken any other assertion. Do not touch `tests/acceptance/`. The Builder lists both edits in the result file. Re-run the desktop suite and report real output.

Planner check, in a scratch copy of 9528dd4 and not committed: before the edit 2 failed, 12 passed (the two files). After the edit 14/14 passed in those files and 70/70 in the full desktop suite (29 files, 4 workers). Prettier check passed. `ruff` is not installed in the Planner session, so the Python lint step was not run.

Execution note: the Builder could not make these edits, so Majid directed the Planner in chat to make exactly these two edits on the `planner/chapters-03-04-fix` branch (PR #19). They are expected-value changes in two test files, 4 lines in total, and nothing else.
