# Cleanup inventory

## Protected and retained
- `packages/player/fixtures/demo-lesson/*`: imported by engine tests and required byte-for-byte by P1-player acceptance. Not an unused prototype.
- `packages/player/preview/*`: imported by unchanged acceptance harness and built by preview-build.
- `apps/desktop/src/index.ts` and package scaffold index files: required by P0 acceptance/module smoke tests.
- All planned chapter/module folders, docs, decisions, contracts and acceptance files: retained as requested.
- Existing narration scripts/manifests: retained for provenance/regeneration and missing-voice review.

## Deletions
None: no tracked deletion candidate has sufficient reference and validation evidence yet. Untracked scratch assets in other worktrees are outside this branch and are not silently removed.

## Structure
The duplicate Chapter 2 content folder was already corrected in the base branch. Content contains no `.ts`, `.tsx`, `.js` or `.py` source. Each implemented module keeps its root/public exports and internal source/tests. Reserved dashboard/access/sync directories have empty source/tests placeholders, not new implementation.

## Khuzaima: please review and confirm
Commit `875cd28` adds comments in existing progress/final-project/widget sources and empty src/tests placeholders plus README notes for teacher/student/access/sync. Nothing was moved/deleted and exports/props/results were not changed. Ownership remains unchanged.
