# Everything on a server, and the computers have internet

Date: 2026-11-20
Status: unconfirmed
Proposed by: Majid (stated in chat: everything on a server; the computers have internet; some chapters will use it; what runs on the server to be decided later)
Confirmed by: (Khuzaima pending)
Open question id: D1, D21, D22, D23

## Decision

- Accounts, progress and results are stored on a server.
- The lab computers have internet. Some later chapters will use it.
- What else runs on the server (training, chatbot, lesson content) is **not decided** and is left for later (D21).
- The "offline first" product rule is dropped. A lesson states in its spec whether it needs the internet.

## Why

It lets a teacher see a whole class in one place and lets a student's progress follow them. The earlier offline-only assumption conflicted with that, and with chapters that need the internet.

## Alternatives considered

- Fully offline desktop app with data on each PC. Rejected by Majid's description: it cannot give a teacher a whole-class view.
- A hosted cloud service. Not excluded, but needs a privacy check because users are minors.

## Consequences

- The server is a single point of failure. A reliability plan is needed (risk 13 in `docs/risks.md`).
- The apps talk to the server through one API contract, so hosting can change later.
- How the app reaches the lab PCs (web app, desktop app, or both) is open (D23).
- Training may move to the server, which helps the weak lab PCs (D1).

## Tell the supervisor? yes (it changes the "installed in school labs, offline" picture)
