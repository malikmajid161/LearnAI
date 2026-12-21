# Lesson 1.2 scene and presentation result

## Delivered

- Traffic-junction scenario, 12 sections, 36 generated English narration clips, approximately 7 minutes 45 seconds.
- Shared deterministic traffic physics, camera-pixel class means, label-error scenario and measured queues/throughput.
- Playback, seeking, sections, transcript, sound and speed controls.
- Click-to-open What if with live conditions, pause/predict feedback, continuation and reset.
- 18 mixed scenario tasks progressing Easy/Medium/Hard, per-part marks, 25-minute timer and expiry submission.
- Reserved independent activity entry; its implementation remains pending by owner request.
- Refreshed Home, consistent spacing, reserved Robo launcher rail and accessible icon.
- Lesson 1.1 section navigation, transcript, computed learning experiment, below-visual timeline and generated modern classroom background.
- Player-state subscriptions replace continuous paused-screen repainting. Scene transitions retain existing narration and computation.

## Verification

- Desktop typecheck passed.
- Workspace ESLint passed.
- Desktop tests passed: 38 tests across 21 files with --maxWorkers=2.
- A default parallel test run hit the existing activity-flow 5-second timeout under local load; the bounded-worker rerun passed without changing its timeout or assertions.
- Production build passed; Vite reports the existing large-chunk advisory.
- Browser checked Home, Lesson 1.1 section layout, a computed example change, playback/pause, chapter entry to Lesson 1.2, scenario ordering/classification, measured results and question feedback.
- The initial 8-task assessment browser run produced 13/13. The expanded 18-task version has automated partial-mark, difficulty and time-expiry coverage, with responsive browser inspection.
- Narrow-screen browser inspection found no document horizontal overflow. Reserved help space separates the launcher from content actions.

## Remaining review and integration

- Urdu narration and complete interface translations are pending.
- Human listening, independent content review and baseline lab hardware performance remain pending.
- Student-record persistence and chapter three-scored/fourth-completion attempt policy are not implemented by this lesson-practice interface.
- Progress can consume learnai:lesson-assessment-submitted with actual marks, responses, time and submission reason; its persistent consumer is pending.
- Chapter 2 and later content remain upcoming.

## Review questions

How is the classifier trained? It measures occupied camera pixels and computes labelled class means; prediction selects the nearer mean.
Why can its controller perform worse? A useful prediction does not guarantee a globally better signal policy. Both roads and matching inputs must be evaluated.
How are false teaching labels handled? The guided error scenario swaps labels and retrains from that evidence, so the displayed result actually changes.
