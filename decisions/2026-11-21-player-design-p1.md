# Player design choices for P1-player-01

Date: 2026-11-21
Status: unconfirmed
Proposed by: Planner, for Majid
Confirmed by: (blank)
Open question id: none

## Decision

The Live Scene player is built as two layers with ports between it and everything else:

- a headless **engine** in plain TypeScript, driven only by `tick(deltaMs)`, with no React, DOM, timers, real clock or randomness;
- a React **view** that only draws engine state and forwards clicks;
- **ports** for stage, widgets, audio, progress, lesson context and identity, so the player never imports another module;
- scripted actions and student actions share one `performAction` path;
- Back and Repeat use the stage's `snapshot()` and `restore()`;
- player types are hand-written until P1-contracts-03 generates them;
- a Vite **preview** (`python tools/dev.py preview`) plays a demo lesson with a stand-in stage and a stand-in widget, so what is built is visible from the first task.

## Why

Majid wants to see each chapter or lesson on screen as it is built. A headless engine makes the lesson logic testable in milliseconds and keeps `scene = f(state)` true. Ports let the player ship before the stage, shell and widgets exist.

## Alternatives considered

One React component holding all logic (hard to test, timers leak in). Waiting for the stage before building the player (blocks everything). Pre-rendered video (rejected in `AGENTS.md`).

## Consequences

- P1-stage-01 and P1-shell-01 must fit the ports in `plans/P1-player-01.spec.md` section 6.
- The preview is English only until the shell owns the language runtime.
- Replacing the hand-written types is a small follow-up in P1-contracts-03.
