# Offline first, with everything also on a server

Date: 2026-11-20
Status: unconfirmed
Proposed by: Majid (stated in chat: the app runs offline; everything is also on a server; the computers have internet; some chapters will use it; what else is on the server is decided later)
Confirmed by: (Khuzaima pending)
Open question id: D1, D15, D21, D22, D23, D24

## Decision

- The app works fully **offline** on each lab PC: lessons, activities, quizzes, accounts and progress. It is a **desktop app**.
- Every PC also **syncs** its data to a **server** whenever the internet is available, so a teacher can see the whole class.
- The computers have internet, and **some later chapters will use it**. Each lesson spec states whether it needs the internet.
- What else the server does (lesson updates, training, chatbot) and where it is hosted are **not decided** (D21).
- Sync rules (D24): append-only events with unique ids, the server merges, a clash between two student IDs made offline is resolved at sync.

## Why

A school lab may have a weak or no connection, so lessons must not depend on it. A teacher still needs a class-wide view, which needs the data to reach one place.

## Alternatives considered

- Web app served from a server, internet required. Not chosen: a dropped link stops the class.
- Fully offline desktop app with no server. Not chosen: it gives no whole-class view.
- Server-first with the app depending on it for login. Not chosen for the same reason as the first.

## Consequences

- Sync is new work (`services/sync`, proposed owner Khuzaima). Its main danger is conflicts: two PCs creating the same student ID, or merging progress without loss (risk 13 in `docs/risks.md`).
- A student's own PC works offline. Using another PC needs the account synced from the server once.
- Passwords of minors are stored, so they must be hashed and the server needs a privacy check (D21).
- Training stays on the lab PC with small models (D1), which keeps the app working offline.

## Tell the supervisor? yes (it adds a server and sync to the "installed in school labs" proposal)
