# Define the engine in AGENTS.md

Date: 2026-11-21
Status: unconfirmed
Proposed by: Planner, at Majid's request
Confirmed by: (blank until confirmed)
Open question id: none (D10 and D17 stay open; no technology is named)

## Decision

Add section 3A (the engine: parts and limits, beat lifecycle, state, actions, reactions, widgets, stage, language, quiz, chatbot, offline, never-list) and section 4A (repository layout) to `AGENTS.md`, so Builders have one place that defines how a lesson runs.

## Why

The engine was only sketched in `docs/architecture.md`. A Builder reading `AGENTS.md` alone could not tell where the player ends and the stage or a widget begins.

## Alternatives considered

Keep the engine only in `docs/architecture.md`. Rejected: `AGENTS.md` is the file every Builder reads first and the one that wins on conflict.

## Consequences

Sections are numbered 3A and 4A so existing references to sections 3 to 14 stay valid. Behaviour is fixed here; formats are fixed later by `contracts/` schemas. The chatbot rules (retrieval, off during quizzes, local student data) now sit in the contract.

## Tell the supervisor? no
