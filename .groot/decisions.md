# LearnAI architecture and design decisions

## ADR-001 — Interface direction for the course and ML activities

**Status** — Accepted
**Date** — 2026-12-12

### Context

LearnAI serves students learning introductory AI and supports live committee demonstrations. The current Electron app uses React, TypeScript and CSS. Chapter content, the lesson player and local ML computations already have separate source locations. The course home has a large hero, a second feature strip and a ten-card chapter list. These sections repeat several claims before the student reaches a working lesson.

### Options

1. **Course and lab** — Use a calm, consistent course layout for navigation. Give activities a dedicated workspace with inputs, a model visualization and an explanation of the result. This requires updating shared components and the screens that use them.
2. **Polish existing screens** — Adjust typography, spacing, controls and image crops within the existing layouts. This is a smaller change with less room to improve the way students discover and understand the ML activities.
3. **Lab-first redesign** — Start the app at a full experiment dashboard. This gives the committee immediate access to models, while students would need a new way to follow the course in context.

### Decision

Choose option 1. Keep Electron, React, TypeScript, the local lesson engine, and the current English and Urdu support. Use a restrained visual palette, reusable control sizes and spacing, deliberate image framing, and plots that explain the active experiment. Teach each concept through a prediction, a change to one input and a short explanation of the computed result.

### References

- Khan Academy Perseus separates authored exercise data, rendering, interaction and scoring. LearnAI can use the same separation of responsibilities around its existing chapter data and local computations. [Perseus architecture](https://github.com/Khan/perseus/blob/main/AGENTS.md)
