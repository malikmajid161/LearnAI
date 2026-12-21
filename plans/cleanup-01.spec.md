# cleanup-01
Status: implementation authorized by direct owner task, 26 November 2026.
Lock: builder:majid
Base: build/L2.1. Branch: build/cleanup-01. One draft PR, never merge.
1. Inventory tracked files and references; baseline all module tests, lint, typecheck, production build, contracts and P0/contracts/player acceptance. Preserve all existing tests unchanged.
2. Clean source structure and comments, READMEs and navigation index. Delete only proven-unreferenced nonprotected files. Record evidence per deletion. Preserve public APIs. Separate commits for Khuzaima paths.
3. Only after cleanup verification: Tauri Windows shell, installer CI artifact and run commands. Record constraints and fallback questions before choosing another runtime.
4. Write all-lesson content plan and scene specs including existing concept IDs, bilingual narration, visual actions and exact stub handoff. Post plan for owner reading before building following lessons.
5. Complete pending Majid scene/quiz/voice work sequentially; no new Khuzaima functionality. Mark stub-dependent lessons nonfinalized.
Verification commands: python tools/dev.py test-contracts; python tools/dev.py test; python tools/dev.py lint; python tools/dev.py typecheck; python tools/dev.py lesson-build; python tests/acceptance/P0-02/check_p0_02.py; python tests/acceptance/P1-contracts-01/check_p1_contracts_01.py; python tests/acceptance/P1-player-01/check_p1_player_01.py. Use unchanged tests. Browser checks are recorded only when actually completed.

## Locked baseline update
Owner locked docs/requirements/LearnAI-SRDS.pdf on 26 November 2026. Follow that exact baseline for subsequent work; preserve the document. Initial existing-code deviations are tracked in docs/srs-implementation-gaps.md. No prior prototype behaviour is treated as a requirement exception.
