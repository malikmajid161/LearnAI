# Design — Course and AI Lab

```mermaid
flowchart LR
  Student --> Course[React course and routes in Electron]
  Course --> Chapter[Chapter UI and bilingual content]
  Chapter --> Lab[Object recognition controls and evidence]
  Lab --> Model[Existing TypeScript classifier]
  Chapter --> Player[Existing local lesson engine]
```

Use one shared control and back-link treatment across Chapters 1–4. The object lab uses the existing teaching examples, test objects and nearest-example classifier. Changing examples or the query recomputes the output immediately. Empty examples and out-of-range examples have distinct explanations. Keep the face-scanner activity available below the model experiment.

Verify navigation, English and Urdu rendering, keyboard controls, responsive widths and model-output agreement with deterministic cases for accepted, rejected and empty datasets.
