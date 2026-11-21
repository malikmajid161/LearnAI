# Lesson 1.1 build status

Status: building; not ready for review or merge

- Owner's nine-scene USB brief replaces the earlier apple lesson proposal.
- Human learning comes first: observation, name/use, varied examples, unseen USBs,
  and asking about a mouse. Robot training starts only after those scenes.
- Storyboard and implementation scope are written; target guided duration is
  190 seconds, subject to actual speech and action pacing.
- Generated 19 offline English MP3 dialogue cues using installed Windows speech:
  David Desktop (teacher), Mark (child), Zira Desktop (narrator).
- Source speech duration: 143.15 seconds from PCM frame counts. This is not the
  finished lesson duration. Audio has not been auditioned or integrated yet.
- Urdu audio pending at the owner's direction. No runtime speech service calls.
- Hosted speech previously returned insufficient credit; no retry or purchase.
- Scene action lists remain scaffolding. Classroom rigs, real model, calculation
  visuals, computed robot reactions and audio integration remain to implement.
- Existing demo and its regression fixtures are unchanged.
- Owner manual review, independent review and target lab hardware checks pending.
## Verification of this planning/audio checkpoint

- P0-02 acceptance: 13 passed, 0 failed.
- P1-contracts-01 acceptance: 9 passed, 0 failed.
- P1-player-01 acceptance: 10 passed, 0 failed.
- New scene/strings validate against local schemas; nine scenes and 19 audio
  references checked. This validates scaffolding, not finished lesson behaviour.
- An initial ad hoc schema invocation lacked the local reference registry and
  attempted to resolve a reserved example domain. Re-running with local schema
  resources passed; no contract or acceptance test was changed.
