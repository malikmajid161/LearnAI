# Lesson 1.1: human learning, then AI

Status: building under explicit owner direction; independent review pending
Lock: builder:majid
Branch: build/L1.1
Dependency: PR #11; no automatic merge
Internet at runtime: none

## Owner direction

On 21 November 2026 Majid delegated storyboard/scope writing and implementation
to this session, supplied the nine-scene USB/classroom brief, and clarified the
teaching order: explain how a person understands an unfamiliar object first,
then relate that example to a robot and AI. BRIEF.md preserves his full request.
This replaces the earlier proposed 10-15 minute apple activity. Guided target:
190 seconds at 1x, excluding pauses and optional exploration. Actual narration
and movement determine final pacing; never truncate dialogue to hit a time.

## Teaching order

1. 0-15s: child observes an unfamiliar metal USB. Teacher names it and explains
   its use. The child does not already know the answer.
2. 15-40s: child handles metal, plastic and swivel USBs; memory cards accumulate.
3. 40-60s: child identifies two unfamiliar USB designs, then asks about a mouse.
   Teacher names it; its new memory card appears. Complete this human example
   before introducing robot training. Human responses are scripted illustrations.
4. 60-90s: robot enters; teacher supplies labelled USB examples. Scan/pattern
   visuals illustrate training, without claiming camera inference.
5. 90-110s: robot tests the same objects; labels and spoken reactions come from
   actual model output. Unknown requires an explicit rejection mechanism.
6. 110-130s: both solve 2 + 3. Timers stop on simulated answer actions.
7. 130-155s: compute 4728 + 6895; show column-addition steps and carries. Robot
   finishes sooner according to configured demonstration pacing.
8. 155-175s: both receive the same deterministic 100-number list. Counters follow
   processed rows; totals are computed from the list. Summary uses recorded
   simulation-clock intervals, always labelled Demo timing.
9. 175-190s: connect examples with predictions and distinguish arithmetic speed.
   Repeat replays; Teach AI opens a working optional local exploration panel.

## Conceptual accuracy

Human understanding is richer than a small feature comparison. Memory bubbles
are a teaching illustration, not a brain simulation. AI may predict incorrectly.
Not every AI learns from labelled examples or automatically recognises unknowns.
Fast arithmetic is ordinary computation, not itself evidence of AI or learning.
No demo timing is presented as measured human cognition or hardware performance.

## Presentation and voice

Live state-driven classroom, never video. Warm detailed background: windows,
board, shelves, two desks, three covered trays and demonstration table. Jointed
teacher/child/robot walk, look, reach, pick up, hand over and place actual props.
Objects follow hands while held. Memory cards, training cards and arithmetic
highlights change with actions. Speaker-specific short caption/dialogue cues.

Majid approved installed offline English speech after hosted synthesis failed
with insufficient credit. Record actual engine, voice and clip durations. Urdu
voice remains pending and visibly disclosed; Roman Urdu captions remain usable.
Bundle audio; no runtime service requests. Pause/speed/back/repeat must keep
narration, timers, props and character motion consistent. Do not claim voice
quality was auditioned if it was only generated.

## Real computation and shared actions

A small nearest-example recognizer compares provided normalized illustration
features with labelled examples and rejects distant queries. Disclose provided
features rather than camera recognition. Inputs contain features and training
labels, never test object names or answer keys. Guided and student teach/test
operations call the same functions. The optional Teach AI panel supports changing
examples/labels and testing again; changed evidence can change the prediction.
Arithmetic uses integer addition and an actual column-addition algorithm. Demo
pacing is configurable independently of answers. No fixed predictions or totals
are stored as animation results.

## Scope

- This lesson folder: brief, storyboard, keyed strings, scene, audio, settings,
  implementation/test records. Supersede the uncommitted apple lesson draft.
- packages/stage: generic classroom, rigs, props, clock-driven moves and tests.
- packages/widgets/sim: actual recognizer, guided/student action path and tests.
- apps/desktop: language runtime, real lesson shell, offline audio/integration.
- packages/player: optional ports only if necessary; old fixtures unchanged.
- Related module dependencies, package-lock.json, necessary development jobs,
  docs/lesson-status.md and owner-direction decision record.
- Existing acceptance tests, contracts and AGENTS.md remain unchanged.

## Verification

Verify human-before-robot ordering, scene/string/audio consistency, model results
with changed input, empty/distant rejection, arithmetic/carries/list totals,
prop attachment, pause/speed/snapshot determinism and shared action functions.
Retain P0, contracts and player acceptance suites. Build and play the actual
lesson including English audio, repeat, caption language and changed examples.
Self-authored tests do not substitute for independent review. Native Urdu review,
owner manual review, independent review and i3/4GB Windows 10 testing remain
pending. Implementation is not complete merely because this storyboard exists.
