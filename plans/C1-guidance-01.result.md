# Chapter 1 local guidance and live evidence result

Status: built; owner and independent review pending.
Task: C1-guidance-01. Permanent Progress ownership remains Khuzaima's;
Majid explicitly delegated this implementation in chat on 2026-11-24.

## Implemented

- Reusable pure local retrieval engine with chapter scope and assessment lock.
- Eight bilingual knowledge topics, hint first, optional explanation, source IDs.
- Desktop panel with suggested questions, free text, language controls and Escape.
- Route changes clear answers; quiz routes disable input and retrieval.
- No remote model, network calls, student-data upload or chat persistence.
- Lesson 1.1 evidence graph uses the exact existing recognizer function.
- Example/label/object edits immediately recompute preview and nearest distance.
- Preview never records tests, changes historical results or completes challenges.
- Recorded lesson-by-lesson roadmap for Chapters 1 to 3; no new lesson claimed.

## Verification

- Desktop: 35 tests passed. Progress: 2 tests passed.
- All workspace typechecks passed; repository lint and format checks passed.
- Contract check: 11 schemas, 2 data files; acceptance: 13 + 9 + 10 passed.
- Desktop production build passed; main chunk remains above 500 kB (warning).
- Browser: teach -> USB preview, remove -> Unknown, hint -> explanation/source,
  navigate to quiz -> previous help hidden and input disabled.
- Tests also cover suggested questions in both languages, unknown queries,
  chapter isolation, label/query edits without tests and startup integration.
- Initial checks found missing suggested-query matching and stale startup test
  assumptions; corrected exact-question retrieval and scoped startup assertions.
- Fixed Windows text decoding damage before final browser/acceptance checks.

## Limits and next work

- This is curated retrieval, not a general-purpose generative chatbot.
- Knowledge/content review and target-hardware performance tests remain pending.
- Mixed-format scored quiz integration is still pending; practice is unscored.
- No independent review, new voice generation, accounts or Progress unlock work.
- Remote CI status is not asserted here; check the pushed PR.

## Review questions

- Are live answers scripted? No: the existing recognizer computes them.
- Does viewing a preview award marks? No: test/score actions stay separate.
- Is this all three chapters? No: finish/review 1.1 before implementing 1.2.
