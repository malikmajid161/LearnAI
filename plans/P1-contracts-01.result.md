# P1-contracts-01 result

Status: building; dev.py integration awaiting Planner clarification
Branch: build/P1-contracts-01
Baseline: main 8cb6cd1
Spec: plans/P1-contracts-01.spec.md (spec-approved, builder:majid)
PR: https://github.com/malikmajid161/LearnAI/pull/7

## Status log

- Schemas, data, standalone checker and README implemented and checked.
- Steps 1, 2, 4 and 7 complete; step 3 integration awaits the question below.
- Step 5 CI line is prepared; it will be applied with the resolved integration.
- Acceptance tests, spec, stubs and other modules remain unchanged.

## Question

The spec permits editing only contracts() in tools/dev.py. Delegating that
function to tools/contracts.py leaves the existing top-level json import unused
and fails ruff F401. Options: remove that single import (recommended default),
or defer integration until its scope is clarified. No import or function change
has been made while the question awaits an answer on the PR.

## Built and files touched

- contracts/schemas/: 11 draft-2020-12 schemas with shared definitions, closed
  objects, scene/quiz/event conditions and valid placeholder patterns.
- contracts/concepts.json: the 59 specified ids, chapters and English labels.
- contracts/constants.json: PASS_THRESHOLD 0.7, CHAPTER_COUNT 10.
- contracts/README.md: file guide, offline validation and change policy.
- tools/contracts.py: local reference registry, schema/data checks, duplicate
  concept detection, counted success output and nonzero failure exits.
- Removed contracts/schemas/.gitkeep; retained contracts/stubs/.gitkeep.

## Commands and trimmed real output

- npm ci: exit 0; found 0 vulnerabilities.
- python -m pip install -e "services/training[dev]": exit 0;
  Successfully installed learnai-training-0.1.0.
- python tools/contracts.py: 11 schemas checked; 2 data files checked.
- python tools/dev.py lint: exit 0.
- python tools/dev.py typecheck: exit 0.
- python tools/dev.py test: exit 0 (existing dispatcher still in place).
- python tests/acceptance/P0-02/check_p0_02.py: 13 passed, 0 failed.
- python tests/acceptance/P1-contracts-01/check_p1_contracts_01.py:
  8 passed, 1 failed; AT-P1C-07 needs the new dispatcher's data-file count.
  All valid/invalid schema fixtures and checker damage tests passed.

## Not done

Dispatcher integration, CI acceptance line and final acceptance/CI verification
await the import-scope answer. No lesson content, cross-file checks, TypeScript
validator, Training API or provider stubs were added. No art/audio handoffs apply.
Both-owner review remains pending; this task is not declared done.

## Committee questions

1. Why a local registry? References resolve offline without network retrieval.
2. Do schemas check string existence or concept order? No; those cross-file
   rules are explicitly deferred to P1-contracts-02.
