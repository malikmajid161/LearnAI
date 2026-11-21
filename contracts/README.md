# Shared contracts

**Owner:** Both (Majid and Khuzaima)

All schemas use JSON Schema draft 2020-12. Their identifiers share
`https://learnai.example/contracts/`; these are names, not network requests.
Validation uses a local registry and works offline after dependency installation.

| File | Defines |
| --- | --- |
| schemas/common.schema.json | Shared identifiers, language codes, scores and timestamps |
| schemas/strings.schema.json | Keyed text and valid runtime placeholders |
| schemas/scene.schema.json | Scene beats, actions, widgets and advance rules |
| schemas/quiz-bank.schema.json | Lesson practice and chapter quiz banks |
| schemas/progress-event.schema.json | Progress events and unlock variants |
| schemas/widget-manifest.schema.json | Declared widget outcomes and result keys |
| schemas/widget-props.schema.json | Runtime widget input |
| schemas/widget-result.schema.json | Runtime widget result |
| schemas/lesson-context.schema.json | Context published by the player |
| schemas/concepts.schema.json | Concept map structure |
| schemas/constants.schema.json | Shared constant structure |
| concepts.json | The 59 planned concept identifiers and chapters |
| constants.json | PASS_THRESHOLD 0.7 and CHAPTER_COUNT 10 |
| stubs/ | Reserved for provider stubs in their own tasks |

Run `python tools/dev.py test-contracts`. The checker validates schemas, both data
files and concept-id uniqueness, then prints schema and data-file counts.
Use `python tools/contracts.py --contracts-dir DIR` to check another contract set.

Unknown properties are rejected except in the explicitly free-form objects.
Widget props/results are runtime messages without schema_version; stored and
other shared files have schema_version 1. Cross-file references such as string
existence, concept order and correct-option membership are P1-contracts-02.

## Changing a contract

Propose a pull request approved by both owners. An additive change keeps
schema_version. A breaking change bumps schema_version, includes a short
migration note and requires both approvals. Update schemas, affected producers
and consumers together. Acceptance tests remain Planner-owned.
