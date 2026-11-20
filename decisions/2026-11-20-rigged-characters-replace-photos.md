# Rigged illustrated characters replace the photo characters

Date: 2026-11-20
Status: unconfirmed
Proposed by: Majid ("we will replace photos")
Confirmed by: (Khuzaima pending; art style still open, D17)
Open question id: D17

## Decision

The two photographic characters (a teacher and a student) are replaced by illustrated characters built from named parts and joints, so they can walk, reach, pick up, carry, place and react.

## Why

A single photo cannot be moved. The lessons need characters that perform visible tasks on the stage while the model computes the real result.

## Alternatives considered

- Keep the photos as still shots with a hologram panel. Rejected: no task animation.
- Short AI-generated video clips. Rejected: product rule 2 forbids video lessons, and baked-in text cannot be made bilingual.

## Consequences

- The art style and rig pipeline need a one-scene test before committing (D17).
- Named parts let the art be swapped later without rewriting moves.
- The photo background may stay only if it passes a style and performance test.

## Tell the supervisor? no
