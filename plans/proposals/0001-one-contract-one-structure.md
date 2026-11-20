# Proposal 0001 - one contract, one structure

Status: proposed. Needs approval from Majid and Khuzaima. The Planner does not edit `AGENTS.md`, so this is a proposal only.

## What was found on 2026-11-20

1. **Two different `AGENTS.md` files exist.**
   - `main` has an engineer-led file: one lead engineer builds everything, modules M1 to M4 belong to Majid and M5 to M8 to Khuzaima, and there are no branch, lock or review rules.
   - Pull request #1 has a version 0.5 file: Planner and Builder lanes, one owner per path, locks, pull-request-only merges, an error protocol, and the data contracts (scene, quiz, progress, access codes).
   - They disagree on ownership, on how work is merged, and on what counts as the plan.
2. **`main` received 7 direct commits** from the helper, so pull request #1 no longer merges cleanly (`AGENTS.md` and `README.md` conflict).
3. **Lesson count differs.** `docs/curriculum.md` on `main` says 27 lessons (3.3 added). Pull request #1 says 26. Use 27.
4. **Quiz scope differs.** `docs/curriculum.md` plans quizzes at topic, lesson and chapter level. Pull request #1 has one quiz per chapter. The pass rule and level order are still open (D7).
5. **Tool names are visible in the repository** (commit author, `AGENTS.md`, `docs/handoffs.md`). Majid asked for neutral names.

## Proposed resolution

Merge the two files into one new `AGENTS.md`, edited by the humans, approved by both:

- Keep from `main`: the product rules (outcomes are computed, never faked), offline first, target lab hardware, style lock, definition of done, handoff format.
- Keep from pull request #1: path ownership, one writer per file, locks, pull-request-only merges, the error protocol, and the contracts folder rules.
- Then close pull request #1 and open a fresh one from the updated `main`.
- Turn on branch protection for `main` on GitHub so direct pushes stop (decision D12).

## Folder structure (this branch)

The structure follows the convention already on `main`:

`content/chapters/chNN_name/lessonNN_MM_name/activities/activity_name/`

- Every chapter has a `quiz/` folder (chapter-level quiz).
- Every lesson has `activities/` and `quiz/` (lesson-level quiz). Topic-level quizzes stay inside their activity.
- Every planned lesson has only a `README.md` with Status, Owner and Lock. Nothing fake is added.
- Status lives only in each lesson's own README, so no shared index file is edited by two people.
- Existing Chapter 3 files were not changed. Only empty `quiz/` and `activities/` placeholders were added.

## Working rule (proposed)

Only the Owner of a lesson edits its folder, and only while Lock is `none` or the Owner's name. Change Lock in its own commit. Shared code (`frontend/src`, `backend`, `tools`) keeps one owner per module once the ownership table is agreed.
