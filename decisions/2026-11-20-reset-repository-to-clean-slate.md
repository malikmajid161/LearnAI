# Reset the repository to a clean slate

Date: 2026-11-20
Status: unconfirmed
Proposed by: Majid (asked for all files to be removed)
Confirmed by: (Khuzaima pending)
Open question id: none

## Decision

Remove every file from `main` and start again from a plan: rules first, then folder structure, then Lesson 1.1 as the pilot. The previous state is kept untouched on the branch `archive/demo-v0`.

## Why

The earlier prototype was a single-screen demo. It had only a still teacher image, no student, no character task animation, one very large `App` component and hardcoded bilingual text. It was pushed straight to `main` with its own rule file, which conflicted with the agreed contract. Continuing from it would carry those problems into every lesson.

## Alternatives considered

- Keep the engine (perceptron worker and tests) and rebuild only the screen layer. This was recommended earlier. Majid chose a full reset. Anything useful in the archive can be copied back through a spec.
- Patch the demo screen by screen.

## Consequences

- Nothing is lost: `archive/demo-v0` holds all 181 files and the full history.
- The paid narration clips and reference photos in the archive are not in `main`. They can be restored if needed.
- Pull requests #1 and #2 are made obsolete by this reset and should be closed by a human.

## Tell the supervisor? no
