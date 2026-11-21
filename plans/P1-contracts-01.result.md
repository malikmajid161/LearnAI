# P1-contracts-01 result

Status: built; owner review pending
Branch: build/P1-contracts-01
Baseline: main 8cb6cd1; spec correction merged from main d8203d2
Spec: plans/P1-contracts-01.spec.md (spec-approved, builder:majid)
PR: https://github.com/malikmajid161/LearnAI/pull/7

## Status log

- Steps 1-8 implemented; final local acceptance: P0 13/13, P1 9/9.
- Planner approved removing the unused json import; PR #8 records the scope fix.
- Corrected earlier status: local 8/1 included an unpushed CI line; the published
  partial head was 7/2. Final results below include the dispatcher and CI line.
- Acceptance tests, provider stubs and other modules remain unchanged.

## Built and files touched

- contracts/schemas/: 11 draft-2020-12 schemas with shared definitions, closed
  objects, scene/quiz/event conditions and valid placeholder patterns.
- contracts/concepts.json: 59 specified ids with chapters and English labels.
- contracts/constants.json: PASS_THRESHOLD 0.7 and CHAPTER_COUNT 10.
- contracts/README.md: schema guide, offline validation and change policy.
- tools/contracts.py: local registry, schema/data validation, duplicate concept
  detection, counted success output and nonzero failure exits.
- tools/dev.py: only contracts() delegation and unused json import removal.
- .github/workflows/ci.yml: one P1 acceptance step added after the P0 step.
- Removed contracts/schemas/.gitkeep; retained contracts/stubs/.gitkeep.
- This result file: trimmed validation summaries, no machine paths.

## Commands and trimmed real output

- npm ci: exit 0; found 0 vulnerabilities.
- python -m pip install -e "services/training[dev]": exit 0;
  Successfully installed learnai-training-0.1.0.
- python tools/dev.py test-contracts:
  11 schemas checked; 2 data files checked.
- python tools/dev.py lint: exit 0.
- python tools/dev.py typecheck: exit 0.
- python tools/dev.py test: exit 0.
- python tests/acceptance/P0-02/check_p0_02.py: 13 passed, 0 failed.
- python tests/acceptance/P1-contracts-01/check_p1_contracts_01.py:
  9 passed, 0 failed; valid/invalid schema fixtures and damage tests passed.

CI: Windows and Ubuntu jobs now run both acceptance suites. Current-head evidence
is kept with the [PR checks](https://github.com/malikmajid161/LearnAI/pull/7/checks)
and the final Builder status comment on that PR.

## Not done

No cross-file checks, TypeScript validator, Training API, provider stubs, lesson
content or UI were added. Both-owner review remains pending; PR #7 is not merged.
Windows 10 / i3 / 4 GB lab-PC verification remains pending. No art/audio handoffs.

## Committee questions

1. Why a local registry? References resolve offline without network retrieval.
2. Do schemas check string existence or concept order? No; those cross-file
   checks are deferred to P1-contracts-02.
