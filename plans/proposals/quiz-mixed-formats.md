# Mixed quiz contract candidate

Status: proposal for joint review. Majid requested the formats; Khuzaima approval pending. The active contracts/ files are unchanged.

The adjacent quiz-mixed-formats.schema.json is a complete candidate replacement for the existing bank schema. It retains the legacy MCQ branch byte-for-byte semantically and adds drag_sort, pair_match, card_sort, drag_fill, tap_region, slider_predict, label_repair and evidence_test. Lesson banks target eight tasks, one of each format; chapter banks target twenty, distributed across these formats. Count rules belong to content validation, not this additive generic bank contract.

Each task has keyed instructions/explanations, concept IDs, difficulty and an explicit points rubric. No per-question retry during an assessed attempt. Whole-attempt limits/timers and revision guidance follow the locked SRDS and the Progress contract; this proposal does not change them. Quiz emits results and never writes unlock state. Keyboard/tap alternatives accompany every drag interaction.

A slider, evidence task or label repair calls a declared real widget through its approved interface. Its criterion is an assessment goal, not a scripted model answer. Provider IDs/configs and the evidence event shape need joint approval before production integration. Follow-up semantic validation checks referenced card IDs, duplicate IDs, bounds, every blank/placement/pair, positive slider step and finite ordered slider bounds. A picture task identifies an explicitly named AI-enabled feature; it never teaches that all phones/cameras are AI.

Implementation order: freeze the reviewed candidate; implement a shared typed renderer/scorer in packages/quiz; write independent schema and interaction tests; migrate Lesson 1.1; verify English/Urdu, keyboard, timing, exactly-once submission and Progress handoff; then migrate lessons in curriculum order. Existing MCQ banks remain valid during migration. No existing acceptance tests may be edited by the Builder.
