# Activity design handoff — Khuzaima

Owner instruction: Khuzaima designs activities for every chapter. Preserve the existing engine, folder structure, learning content, quizzes and student records. Work one activity at a time; finish verification before starting the next.

## Required interface

- Reuse CourseWorkspace and the shared interface-system.css tokens. Do not create a separate shell, global palette, navigation bar or duplicate back button.
- Keep Learning → Activity → Quiz in that order. Activity is a student task, not another narrated lesson or an automatically answered demonstration.
- Use the shared chapter cards and separate Chapter practice group. Keep card edges, padding and action baselines aligned.
- Retain 80% default zoom. Test at 390, 768 and 1280 CSS viewport widths.
- Support both light and dark themes via data-theme and existing tokens. Pair text and surface colours; test headings, helper text, input values, feedback, disabled states and captions. Never invert artwork.
- Use blue for primary actions; teal for activity accents, slate-blue for assessment, coral/gold sparingly for supporting information. Status must use words/icons as well as colour.
- Controls must have visible keyboard focus and at least 44px base CSS targets. Provide click/keyboard alternatives to drag and drop. Use logical CSS properties for Urdu RTL.
- Keep explicit labelled parent Back navigation. Avoid browser-history dependence.

## Required learning behaviour

1. Show one simple goal and a familiar example. Use very basic English, short sentences and one new idea at a time; provide corresponding Urdu.
2. Ask the child to predict an outcome before changing one input.
3. Let the child manipulate real inputs. Show the calculated outcome and a short explanation of why it changed. Never hard-code a pretend AI answer.
4. Let the child retry without losing unrelated progress. Do not reveal quiz answers from activities.
5. Record completion only after meaningful work, using existing progress APIs and the active student scope. Never mark completion just because a screen opened. Report storage failure instead of claiming success.
6. Connect the next action to the correct lesson quiz. Unbuilt content stays explicitly locked; do not fabricate ready lessons.

## Source boundaries

- Chapter 1: chapters/ch01_what_is_ai/activity/; shared ChapterOneActivityLayout.
- Chapter 2: chapters/ch02_data_the_fuel_of_ai/ui/activity/ and existing data/models.
- Chapters 3–4: app/src/features/guided-learning/GuidedCourse.tsx, GuidedPlayer.tsx activityOnly mode, and computation.ts. Preserve computation functions.
- Shared shell: app/src/CourseWorkspace.tsx; theme/language: InterfaceLanguage.tsx; shared appearance: interface-system.css.
- Student records: features/access/course-progress.ts and chapter-specific progress stores. Teacher reads the same scoped records.

## Definition of done for EACH activity

- Correct learning/activity/quiz URLs; one Back control; selected phase visible.
- Text, narration, caption, visual action and task teach the same idea. Timed captions currently use estimated sentence timings on the audio clock; do not claim word-perfect alignment without authored timestamps.
- Known, changed-input, empty/invalid and retry cases verified against actual calculations.
- Keyboard-only completion; accessible labels; no colour-only feedback.
- English/Urdu, light/dark and three viewport widths checked. No overflow, clipped labels or low-contrast text.
- Two mock students have isolated records; the teacher sees the actual completion. Reload/navigation preserves progress.
- npm run typecheck and npm run build --workspace @learnai/desktop pass. Keep build/test output outside the checkout.
- Record evidence, unresolved issues and affected files in .groot/specs/course-ai-lab/hci-review.md. Do not mark untested items as passed.

## Current limits / unfinished work

- 30 numbered lesson shells exist; 19 are locked placeholders. The data introduction 2.0 is also visible. This does not mean 30 lessons of content are finished.
- Chapter 2 visuals still need the requested character/action-based teaching treatment to match Chapter 1. Outer shell consistency is not content parity.
- Simple-English content revision and matching regenerated narration remain unfinished. Do not replace captions alone while keeping contradictory recordings.
- Accounts/progress are local-device previews; server authentication and cross-device sync are not implemented.
- A full contrast, assistive-technology and human usability audit is still required. The HCI review describes scoped checks only.
