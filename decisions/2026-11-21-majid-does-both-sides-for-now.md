# Majid builds and approves both sides for now

Date: 2026-11-21
Status: unconfirmed
Proposed by: Majid (stated in chat), recorded by the Planner
Confirmed by: (blank; Khuzaima has not read it)
Open question id: none (changes how D5, D10, D12, D18 and D19 are applied, not what they say)

## Decision

For now Majid does the work of both members and approves everything. Planning, specs, Builder tasks and merges go ahead without waiting for Khuzaima. Khuzaima's modules keep his name as owner in the docs and in `CODEOWNERS`; the work in them is done by Majid in the meantime.

Khuzaima's approvals are deferred, not waived: D10 (stack), the language decision, the contract design choices, and the `AGENTS.md` language edits stay `unconfirmed` until he has read them.

## Why

Majid wants progress without waiting. Khuzaima's availability is the blocker, not a disagreement with him.

## Alternatives considered

Wait for Khuzaima before every shared change (slower, and nothing in P0-02 or P1 touches a decision he is likely to reject). Split the work by chapter (rejected earlier, see `2026-11-21-split-by-module-every-chapter.md`).

## Consequences

- Specs for Khuzaima's modules (`P1-widgets-01`, `P1-progress-01`, the activity part of each lesson) carry `Owner: Khuzaima (built by Majid for now)`.
- Section 10 of `AGENTS.md` still applies to him: before the viva he must read and be able to explain every line in his own modules. Work done for him now is a debt to him, not a transfer of ownership.
- Anything built on an unconfirmed decision may need rework if he disagrees. The cheapest time to ask him is before the Builder starts on the contracts, the language rule and the widget manifest.
- A single-author history on his paths may matter to the supervisor, who marks individual contribution. Majid should decide whether to say so.
- Branch protection that requires a second reviewer will block merges if only Majid's account is used (D12).

## Tell the supervisor? Majid to decide
