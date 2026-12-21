# Lesson 1.2 clarity revision — 16 December 2026

Owner request: explain AI versus ordinary software in simple words before the traffic simulation; make the simulation understandable. Active scene builder: Majid, under the direct owner authorization in AGENTS.md.

Lesson now opens with the existing phone example and a short bilingual explanation of written instructions versus patterns learned from examples. The face comparison is explicitly identified as an illustration, not a trained face recognition system.

A new second section isolates one traffic decision. Students inspect the actual classifier's labelled examples, select a one-car or five-car road, predict the comparison, and reveal calculated model predictions and controller times. Input changes clear the revealed answer and prediction; retry requires no navigation. The fixed timer and classifier-based controller show separate explanations. Text explicitly explains that ordinary software can also respond to changing inputs and that the trained model can be wrong. No student records, activities or quizzes were changed.

Moving junctions retain their computation and narration. A guide explains why the initial sections show identical controllers and when the classifier affects timing. New explanatory sections are text and interaction; new narration was not generated.

Verification:

- `npm run typecheck --workspace @learnai/desktop`: passed.
- `npm run build --workspace @learnai/desktop -- --outDir C:/Users/Admin/AppData/Local/Temp/learnai-l12-build`: passed; Vite reports a large chunk warning. Output is outside the checkout.
- Node assertions against the current traffic module: one-car picture classified quiet; five-car picture classified busy; swapped training labels reverse the five-car prediction; both controllers have identical arrivals and conserve cars at 0, 12, 24 and 42 seconds. Passed.
- `npm run typecheck`: blocked by missing `vitest` declarations in existing player, progress, quiz, stage and simulation package tests. Desktop and other non-test packages passed.
- Browser interaction, visual checks at multiple widths, Urdu/light/dark rendering, target hardware and independent review were not performed. New CSS uses shared theme tokens, wraps controls and changes comparison columns to one below 600px; these are implementation details, not visual test evidence.
