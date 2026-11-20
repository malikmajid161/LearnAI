# Majid is team lead; the Planner is shared

Date: 2026-11-21
Status: unconfirmed
Proposed by: Majid (stated), recorded by the Planner
Confirmed by: (blank until Khuzaima has read it)
Open question id: D18

## Decision

Majid is the team lead and does the initial planning. Implementation is done separately by each member with their own Builder. Both members use the same Planner (each in their own session, under the rules in `AGENTS.md`).

## Why

One person sets the plan so the structure stays consistent. Each member still builds and must explain their own modules at the viva.

## Alternatives considered

Khuzaima asks for specs only through issues or pull request comments (the earlier default for D18).

## Consequences

- Approval rules are unchanged: the owner of a path approves its specs, and both approve changes to `AGENTS.md` and `contracts/`.
- A Planner session has no memory of earlier sessions. Every decision made in chat must be written into the repo the same day.
- Khuzaima's Planner session needs the repo attached (D12) to read the rules and push `plan/<id>` branches.
- Two Planner sessions must not write the same spec: the owner of the path asks for it, and the lock rule applies.

## Tell the supervisor? no
