# Chapter 2 implementation specification

Activity owner: Khuzaima
Activity lock: builder:khuzaima
Activity authorization: plans/all-chapters-activity-handoff.md supersedes older activity exclusions and whole-lesson lock interpretations.
Status: spec-approved (owner request in chat, 25 November 2026)
Lock: builder:majid
Scope: all three Chapter 2 lessons, scene experiments, independent learning activities, mixed assessment and local guidance integration, authorized by the owner request to complete Chapter 2. No acceptance tests or contracts are edited.
Paths: apps/desktop/src/features/chapter-02/, content/chapters/ch02_data_the_fuel_of_ai/, shell navigation/home integration, guidance knowledge integration, apps/desktop/tests/, docs/lesson-status.md, plans/.
Sequence: 2.1 school-event data desk; 2.2 recycling collection dataset; 2.3 school garden quality investigation. Each lesson has eight narrated live sections, captions, timeline, sound/speed controls, a separate click-to-open What if, an independent activity and scenario assessment. English narration is bundled; Urdu-script content remains usable without mispronounced synthetic Urdu speech.
Real computation: character/pixel/sample/count statistics; nearest-neighbour classification from edited labelled examples; deterministic held-out tests, missing/duplicate/label/coverage diagnostics and per-group accuracy. Reference fixtures verify expected predictions. Synthetic data only.
Assessment: choice, classification and ordered pipeline tasks; keyboard-equivalent select controls for drag/drop; Easy/Medium/Hard; timed full attempts, no per-question retry. Three scored chapter attempts; fourth guided completion awards the pass threshold on completion while preserving raw marks. Partial shuffle/change from a larger bank; history includes answers, times, concepts and revision guidance. Lesson practice does not unlock chapters. Progress storage is isolated per preview student and class. No real authentication or server sync is claimed.
Verification: npm ci; npm run typecheck; npm run test --workspace @learnai/desktop; npm run build --workspace @learnai/desktop; python tools/dev.py lint; python tools/dev.py test-contracts. Run unchanged acceptance checks where available. Browser manual review and independent review remain separate from automated verification. Do not merge.

## Learning clarity follow-up (26 November 2026)
Preserve existing Lesson 1.1 Urdu recordings and Roman captions unchanged. Keep interface language separate from caption/media preferences. Add Roman captions for Chapter 2 and retain English audio while switching the interface. Use focused guided scenes with short narration, optional fuller written explanation and nine understanding checks. Apply docs/ui-guidelines.md to revised screens. Narration regeneration utilities in apps/desktop/scripts/ are included in scope; they generate only Chapter 2 English WAV files and measured durations. Urdu narration for Chapter 2 is not falsely advertised as available. Manual listening and visual review remain distinct from automated checks.
