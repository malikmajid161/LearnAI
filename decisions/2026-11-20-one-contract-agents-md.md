# One project contract: AGENTS.md v1.0

Date: 2026-11-20
Status: unconfirmed
Proposed by: Planner, at Majid's request
Confirmed by: (both members pending)
Open question id: D5, D12

## Decision

Replace all earlier rule files with one `AGENTS.md` (v1.0). It sets roles (human owner, Builder, Planner), product rules, one owner per path, the task loop, locks, git rules, the quality bar, and "ask when unsure".

## Why

Two competing rule files existed: one written by the Builder on `main` and one written by the Planner on a pull request. Different module splits, different branch rules, different quiz rules. A single file is the only way to avoid conflicts.

## Alternatives considered

- Merge the two files line by line. Rejected: they disagreed on structure, not wording.
- Keep the Builder's file as the authority. Rejected: it assigned modules differently from the submitted proposal and had no lock or pull-request rules.

## Consequences

- Both members must approve the pull request that contains it (it takes effect then).
- The product rules from the earlier file that are kept: outcomes are computed, no video lessons, same function for autopilot and student, offline first (now with server sync), target hardware, explain your work.
- Rules not carried over: the Phaser stack, the six-chapter list, the handoff-request format for images and voices. They belong in specs if they return.

## Tell the supervisor? no
