# Classroom stage

**Owner:** Majid

Original SVG classroom, jointed teacher, school child and robot. The renderer
accepts state, already-resolved labels and optional board/foreground slots; it
contains no lesson, language selection, arithmetic or AI logic.

The deterministic World implements walk/carry interpolation, reach, held-object
attachment, hand-over, placement, reaction, visibility and writing-hand motion.
Snapshots include active motion. Pause and rate changes use the supplied clock.
Metal and plastic USB bodies have different shapes, finishes and material cues.

Run `python tools/dev.py test-stage` from the repository root. School i3/4GB
hardware performance remains unverified.

Six generic mouth poses can be driven by supplied speech timing. The stage does
not read or select audio; the shell passes the current pose. Memory bubble
placement is in the shell, with dots outside the head, not over either eye.
