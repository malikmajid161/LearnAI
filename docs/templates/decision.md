# Decision template

One file per decision in `decisions/`, named `YYYY-MM-DD-slug.md`.

```
# <Decision title>

Date: YYYY-MM-DD
Status: unconfirmed | confirmed | rejected | superseded
Proposed by: <person or role>
Confirmed by: <names, with date> (blank until confirmed)
Open question id: D<n> (if any)

## Decision

## Why

## Alternatives considered

## Consequences

## Tell the supervisor? yes / no
```

A helper (Builder or Planner) only ever writes `Status: unconfirmed`. A human owner changes it.
