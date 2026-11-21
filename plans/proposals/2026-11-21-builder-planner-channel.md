# Proposal: Builder and Planner talk through the repo

Date: 2026-11-21
Status: proposed (Majid asked for it in chat; Khuzaima has not read it)
Changes: `AGENTS.md` section 6, "If something is unclear, wrong, or missing"

## Why

Today a Builder with a question writes it in the result file and asks its human owner in the chat, so the owner carries messages between the Builder and the Planner. Majid wants them to communicate through the repo and wants the Builder to ask when there is a problem.

## Exact edit

In `AGENTS.md` section 6, replace:

> Stop. Write a `Question:` in your result file and ask your human owner in the chat. Do not guess, and do not work around it.

with:

> Stop on that point. Post a `[Builder] question` comment on your task's draft pull request, with the options you see and the default you would take, and carry on with the parts that do not depend on it. Do not guess. Ask the human owner only if the question is about scope, the deadline or a human choice, or the Planner has not answered. Post a short `[Builder]` status comment when you start, finish each step, are blocked, and are done. The full rules are in `docs/workflow.md` section 8a.

Until `AGENTS.md` is changed (both members approve), `docs/workflow.md` section 8a is followed by agreement.
