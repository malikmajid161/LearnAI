# P1-player-01 result

Status: built; owner review pending
Branch: build/P1-player-01
Approved spec baseline: main ca153e3 (PR #10, including Windows runner fix)
PR: https://github.com/malikmajid161/LearnAI/pull/11

## Status log

- Steps 1-9 complete locally; final required-command sequence passed.
- Planner resolved the Windows npx runner dispute in PR #10; no Builder test edits.
- Missing values render ? per acceptance tests and the Planner answer on PR #11.
  PR #12 aligns the wording; no behaviour change or merge is required to build.
- CI evidence for the pushed head is recorded in the final Builder PR comment.

## What was built

A deterministic tick-driven engine with beat phases, shared scripted/student
performAction, snapshots, replay, language/speed/pause controls, isolated widgets,
computed result placeholders, structured defects and contract-shaped events.
React PlayerView draws state and forwards controls through the public API.
The visible preview supplies an SVG stand-in stage and a real choice comparison,
plus live events/context/defects panels. It is a demo, not Lesson 1.1 content.

## Files touched

- packages/player/src/engine/: types, text/result helpers, engine.
- packages/player/src/view/PlayerView.tsx and src/index.ts: view and exports.
- packages/player/preview/: entry, page, labels, port store, SVG stage and styles.
- packages/player/fixtures/demo-lesson/: two exact acceptance fixture copies.
- packages/player/tests/: API smoke and lifecycle edge tests.
- packages/player/package.json, tsconfig.json, vite.config.ts and README.md.
- package-lock.json; tools/dev.py (two new jobs); CI (one acceptance step).
- ops/errors/P1-player-01-{typecheck,install-lock}.report.md: workflow error records.
- This result file. Acceptance tests, contracts, spec and other modules unchanged.

## Commands and trimmed real results

- npm ci: exit 0 (after stopping this task's development server file lock).
- python -m pip install -e "services/training[dev]": exit 0.
- python tools/dev.py lint: exit 0.
- python tools/dev.py typecheck: exit 0.
- python tools/dev.py test-player: 2 test files, 5 tests passed.
- python tools/dev.py test: exit 0; module suites and contract validation passed.
- python tools/dev.py preview-build: exit 0; standalone output is 242696 bytes.
- python tests/acceptance/P0-02/check_p0_02.py: 13 passed, 0 failed.
- python tests/acceptance/P1-contracts-01/check_p1_contracts_01.py:
  9 passed, 0 failed.
- python tests/acceptance/P1-player-01/check_p1_player_01.py:
  10 passed, 0 failed; all 60 Vitest acceptance tests passed.

## Browser check and what to click

`python tools/dev.py preview` opens the demo at the address Vite prints.
Also tested the built dist/preview directory through a plain local file server.
Browser scripts/styles were local, and browser console errors/warnings were empty.
A screenshot was captured for the chat; it is not a source asset or tracked file.

1. Watch the teacher walk/reach, the apple highlight and the student react.
2. Pause/Play, change speed and switch English/Roman Urdu; position is kept.
3. At the activity choose Another object for 0%, then Repeat and Apple for 100%.
   The event/context panels show the computed result and selected value.
4. Let the lesson finish, then Back/Repeat; completed-beat events do not duplicate.
5. Defect log shows audio_missing: captions are the intentional audio fallback.

## Limits and handoffs

No real character rig, audio, widget catalogue, shell, progress store, chatbot,
quiz or finished lesson was built. No new art/audio handoffs apply to this task.
The preview uses fixed local identity values and supplied demo configuration.
Windows 10 / i3 / 4 GB performance and the actual desktop installer remain untested.
Both-owner review remains pending; this build PR is not merged.

## Committee questions

1. Why tick-driven? Tests and the UI supply elapsed time; the engine reads no
   real clock/random source, so identical actions and ticks reproduce the lesson.
2. How are stale widget results stopped? Each mount has a generation token;
   callbacks from a replayed, retried, completed or destroyed mount are ignored.
3. Is 100% an AI accuracy claim? No; it is this demo widget's computed choice
   score, obtained by comparing the selected option with its configuration.
