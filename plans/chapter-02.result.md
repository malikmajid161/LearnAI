# Chapter 2 implementation result

## Status log
- Implemented all three lessons under the owner request to complete Chapter 2.
- Corrected the duplicate chapter directory reported on PR #17.

## Built
- 2.1: school-event input desk; character, pixel, audio-sample and attendance calculations.
- 2.2: recycling dataset, editable labels, nearest-example model and separate tests.
- 2.3: garden data investigation; missing, duplicate and incorrect records, coverage and group evaluation.
- Eight English-narrated sections per lesson; 24 bundled WAV files, true Urdu-script captions/interface, seeking, speed and mute.
- Separate learning, activity, quiz, guidance and progress folders.
- 36 authored tasks; 12 per-lesson practice tasks and 24 per chapter attempt, Easy/Medium/Hard, choice/sort/order with keyboard equivalents.
- Full-attempt timer, partial marks, raw/awarded scores, per-student history, restored in-progress attempts and concept revision links.
- First three chapter attempts are scored; fourth is guided completion. After its timer reaches zero it remains open until completed. Completion awards at least 70%, preserving raw marks.

## Verification
- npm ci --ignore-scripts: 0 vulnerabilities.
- npm run test --workspace @learnai/desktop: 23 files, 53 tests passed.
- npm run typecheck --workspace @learnai/desktop: passed after correcting a NodeList iteration in the new test.
- npm run build --workspace @learnai/desktop: passed; existing large-bundle advisory remains.
- python tools/dev.py lint: passed (layout, ESLint, Prettier, Ruff).
- python tools/dev.py test-contracts: 11 schemas, 2 data files checked.

## Remaining review
- Browser visual review and independent review are not yet recorded.
- Urdu recorded narration is not included; captions and transcript are available.
- Synthetic feature models demonstrate a limited task, not photographic classification.
- Preview identity and local storage are not secure authentication or server sync.
- Fourth-attempt completion timing is explicit above and needs owner review.
- Chapter 3 remains unavailable; this change does not claim it exists.

## Review questions
- Why can shade performance improve? The same nearest-example function receives relevant labelled shade evidence; the fixed test set is unchanged.
- Is the quiz just multiple choice? No: sorted groups and ordered workflows receive per-part scores and support drag/drop and keyboard operation.
- Where is progress stored? Under the current preview class/student key on this device, including answers, timestamps, concepts and scores.
