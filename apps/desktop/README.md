# Desktop lesson preview

**Owner:** Majid

The student screen now runs Lesson 1.1, rather than the player regression demo.
From the repository root:

```text
npm ci
python tools/dev.py lesson
```

Open the local address printed by Vite (port 4330). Start the lesson to allow
browser audio. `python tools/dev.py lesson-build` produces `apps/desktop/dist`;
serve that directory with a local static server. Its relative asset URLs and
bundled MP3s require no external font, model or speech service at runtime.

The twelve-scene story explains Ali's learning first, then relates it to Robo.
After the story, Try with Robo has four linked teaching, repair, removal and unseen-object challenges. Numerical
model settings are intentionally absent from the first lesson. The same pure
model reducer powers guided and student actions. It compares provided shape/plug
measurements, not camera pixels. Arithmetic and column carries are computed.
Demo timers describe illustrative character pacing, not measured human speed.

English uses installed Windows speech voices generated at build time; Urdu audio
is explicitly pending, with Roman Urdu captions available. Pausing, speed,
repeat, back, sound and caption language are available. Leaving the visible tab
pauses playback. This preview has in-memory progress events only; accounts,
unlocks, persistent progress and sync remain separate planned modules.

Validation:

```text
python apps/desktop/scripts/check_lesson.py
python tools/dev.py typecheck
python tools/dev.py test-desktop
python tools/dev.py lesson-build
```

Owner review, independent review and the target school hardware run are pending.

The guided lesson runs about six minutes and includes actual digit recognition,
next-word suggestions and preference-based book ranking. Speech-mouth events
are generated alongside each audio file; audio hashes detect mismatched assets.
Activity correctness and prediction agreement are separate; the final challenge
requires real 5/5 coverage after improving evidence. Authoring scripts for local
voice packaging and digit-model regeneration are in scripts/. Those jobs are
optional; Python/scikit-learn/speech generation is not used at app runtime.
