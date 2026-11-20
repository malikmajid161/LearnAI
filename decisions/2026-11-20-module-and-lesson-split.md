# Module and lesson split between Majid and Khuzaima

Date: 2026-11-20
Status: unconfirmed (the lesson split is superseded by `2026-11-21-split-by-module-every-chapter.md`)
Proposed by: Planner
Confirmed by: (both members pending)
Open question id: D5, D19

## Decision

Modules as in `docs/ownership.md`. Majid: player, stage and characters, app shell, quiz, tools guide, training. Khuzaima: widget engine, dataset builder, progress and chatbot, access, teacher dashboard, student dashboard, final project.

Lessons: Majid owns 1.1, 1.2, 3.1-3.3, 5.1, 5.2, 6.1, 6.2, 7.2, 7.3, 9.1-9.3 (14). Khuzaima owns 2.1-2.3, 4.1-4.3, 7.1, 7.4, 8.1, 8.2, 10.1-10.3 (13).

## Why

The module split follows the October 2026 correction (Quiz and Tools Guide are Majid's; Simulation Engine and Dataset Builder are Khuzaima's) and adds the new modules (access, two dashboards) to Khuzaima. Lessons are split by chapter so the two members build in separate folders in parallel, matched to the modules each is closest to.

## Alternatives considered

- Alternate lessons within every chapter. Rejected: both Builders would constantly touch the same chapter and the same widgets.
- Majid builds all lessons. Rejected: it makes the player owner the bottleneck for the whole course.

## Consequences

- Khuzaima has more modules; the lesson count slightly favours him as lighter. It can be rebalanced after Phase 1.
- Cross-owner needs go through `change-request` issues.

## Tell the supervisor? no (workload balance may matter to the committee, see D6)
