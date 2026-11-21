# Contract design choices for P1-contracts-01

Date: 2026-11-21
Status: unconfirmed
Proposed by: Planner (for Majid and Khuzaima to confirm)
Confirmed by: (blank until both have read it)
Open question id: none (follows D7 and D24)

## Decision

The first contracts (`plans/P1-contracts-01.spec.md`) are built on these choices:

1. JSON Schema draft 2020-12, shared definitions in `common.schema.json`.
2. A beat has one narration string id, not one per language, because `strings.json` holds both languages under each id.
3. Beat ids count beats in timeline order (`1.1.1`, `1.1.2`, ...); the lesson part is the beat's `type`.
4. The schemas know the language codes `en` and `ur` but not the script of `ur` text, and have no text-direction field.
5. Numbers in text are placeholders, `{{name}}` or `{{name:format}}`, filled from the widget's real result.
6. A scene action is `move` (a character move, name from the fixed list of eight) or `act` (anything else).
7. Quiz levels are `topic`, `lesson`, `chapter`; Medium, High and Final are not in the schema.
8. Every progress event has `id` (UUID), `pcId` and `at`; `studentId` on all but a class-wide unlock.
9. Cross-file rules (ids resolve, concepts introduced earlier, placeholders match widget outputs) are a separate task, P1-contracts-02.

## Why

Items 2 and 3 remove two inconsistencies in the earlier drafts (a lesson with nine beats could not be numbered by parts, and two string ids per line duplicated what the strings file already holds). Item 4 keeps the schemas valid whichever way the unconfirmed language decision goes. Item 8 follows the offline-first rule: events made on different PCs must never collide. Item 9 keeps the task small enough for one Builder run and one review.

## Alternatives considered

Two string ids per narration line (as `docs/architecture.md` section 3 drafts it): longer files, no gain. Beat id equal to the part number: cannot number a lesson with more than four beats. Enforcing Roman Urdu in `ur` now: hard-wires a decision Khuzaima has not confirmed.

## Consequences

`docs/architecture.md` section 3 must be updated to match once these are confirmed. Changing any of these after the Builder has finished is a breaking change of a contract (version bump, both approvals), so it is cheapest to answer Q1 to Q6 in the spec before approving.

## Tell the supervisor? no
