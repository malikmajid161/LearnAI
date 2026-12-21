# Assessment policy result

Status: implemented and unit-verified; chapter UI integration pending.
Owner: Majid. PR: #18. No storage/unlock writes or shared contract edits.

Pure functions in packages/quiz/src/assessment-policy.ts implement coverage/difficulty selection, fresh-item preference, explicit insufficient-bank coverage status, original deadlines, immutable response-change history, up to three scored attempts, fourth completion credit and actual-score separation, untimed practice, partial timeout submission and idempotent submission. They receive history/time from their caller. This is not a Progress persistence implementation.

Actual quiz output:
```text
Test Files  2 passed (2)
Tests  9 passed (9)
```
Seven tests are new; the two existing tests are unchanged. Full workspace test/lint/typecheck/build/contracts and P0/contracts/player acceptance passed after this addition. See the Lesson 1.1 continuation report for the shared verification excerpts and limitations. The current screens still need to consume this policy; no integrated assessment-policy compliance claim is made.
