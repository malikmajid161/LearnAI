# Concrete animated scene delivery

Status: built change; Chapters 1–4 remain under verification. Owner: Majid. PR #18.

Replaced the six default graph presentations with distinct object simulations: measured-ball sorting, separate teaching/test trays, books moving to computed shelves, fruit scanning, four inspection-result baskets, and garden recorded/predicted water comparisons. Removed the default graph renderer rather than keeping a duplicate implementation.

Narration time controls object movement; the same time gives the same frame. What-if has a separate controllable experiment clock, replay, and automatic replay after an input change. Returning to narration closes the experiment. Guided actions select inputs only; all predictions, cluster memberships, errors and water amounts still come from the existing calculations. Guided false-alarm and missed-damage examples use different decision thresholds; garden examples compare small and large neighbour counts.

Updated 17 English/Urdu explanation paragraphs and corresponding English recordings to match the concrete objects. Packaged/validated all 48 English clips with measured durations. No Urdu voice replacement, contracts, acceptance tests, existing tests or Khuzaima provider features were changed.

Fixed a pre-existing character torso path whose adjacent positive coordinates merged into an invalid SVG number. Added a complete-control-point regression check. Six rendered scene stills were inspected for geometry; minor label/can/character-boundary issues were corrected. Static review is not a complete browser/native walkthrough.

## Verification excerpts

```text
Test Files  4 passed (4)
     Tests  24 passed (24)
```

Stage: 3 tests passed. Desktop typecheck and targeted ESLint passed. Production build passed, retaining its large-chunk warning. Unchanged schema validation: 22 content files, 48 English clips present.

P0 acceptance: 12 passed, 1 failed. A first Windows console-decoding failure was rerun with PYTHONUTF8=1; the remaining failing test step exposes the two already-disputed old assertions that Chapter 3 must be absent and eight chapters must be Coming soon. No test was edited to make this pass. CI is not claimed green.

Question: Can a moving object invent a result? No: its destination and displayed quantities are read from calculated scene state. Question: Does pausing an experiment advance the lecture? No: their clocks are separate and covered by a controlled-frame test.
