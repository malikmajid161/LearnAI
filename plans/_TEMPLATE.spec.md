# Task <id>: <short title>

Writer: Planner only.

- Status: draft | approved | in-progress | review | done
- Lock: none | planner | builder
- Owner (human): Majid | Khuzaima
- Path: <one path from AGENTS.md section 4>
- Branch: builder/<id>

## Goal
<one paragraph: what must be true when this task is done>

## Contracts used
<links to sections of AGENTS.md or files in /contracts, with schema_version>

## Steps
1. <small, ordered, verifiable step>

## Acceptance tests
<files under /tests/acceptance. Builder must not edit these>

## Commands to run
```
make test-<module>
make test-contracts
```

## Out of scope
<what Builder must NOT touch>
