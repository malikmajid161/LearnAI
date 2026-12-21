# School desktop delivery — 19 December 2026

Active builder: Khuzaima. Owner authorized integration and publication to main, with a refreshed portable executable. Requirements-baseline files were not edited. This record does not claim full requirements compliance.

The desktop distribution includes a private school-server runtime. A teacher selects Teacher, starts the school server, saves the private teacher credentials, and opens the teacher workspace. Class creation offers Class 9, Class 10 or another grade and an optional section name. Students use the displayed school-network link and their class code. Existing databases remain outside the executable in the application user-data directory. Closing the host application stops its server. Only the trusted local renderer can invoke the fixed hosting commands.

Latest main updates include sample datasets, picture variants and real on-device image model training. No training BAT command or separately installed training service is required. Dataset and training-history storage is scoped to the signed-in account. Unowned legacy dataset storage is preserved without exposing it to a different student. Lesson 1.1 uses the existing template with visual sorting, pattern ordering and picture classification practice.

The four requirements changes have individual topic PRs: 78 (login lock interval/countdown and visibility control), 76 (English assessment content and optional Urdu question wording), 80 (untimed practice isolated from chapter progression), and 79 (guide blocked only during an active scored attempt).

Validation on Windows:

- `python tools/dev.py test`: 168 frontend tests, 13 training-service tests and 44 access-server tests passed. `make` is unavailable on this host; this command is the Makefile test target.
- `npx tsc --noEmit -p app/tsconfig.json` and `npm run build` in `app/` passed. The build reports large-chunk warnings.
- `node --test tools/check-external-links.test.mjs` passed.
- Frozen-runtime smoke check covered first/repeated setup, concurrent start, serving the real web build, teacher login, grade persistence, two student accounts, stop/restart and saved records.
- Packaged Electron 0.2.0 passed a real preload/IPC setup-and-start check using an isolated profile. The bundled server served the packaged web assets successfully. The portable executable was copied to the desktop delivery path, its SHA-256 matched the build, and the application opened with a responsive LearnAI window.
- Headless Chrome at 360px: 14 English/Urdu cases covering login/visibility, lockout countdown, Chapters 1–4 and lesson practice passed without unexpected console errors, page exceptions or horizontal overflow. The deliberate lockout case generates an expected HTTP 429 console entry. Chapter 1 was submitted to verify guidance restoration. Chapter questions used English with optional Urdu wording; interface controls remained in their selected language.
- A real server and two browser students exercised teacher setup, Class 9 creation, student registration/login, import of 20 synthetic pictures, training to a measured result, and account isolation at 360px without console errors or horizontal overflow. No student data was used.

Limitations: physical second-laptop discovery/firewall prompts, clean-machine installation, 50 concurrent students and target school hardware were not verified. The executable is unsigned. Release assets contain no local school database or student datasets. No unrelated historical PRs are included.
