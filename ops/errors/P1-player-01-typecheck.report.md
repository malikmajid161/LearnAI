# P1-player-01 type narrowing

Command: python tools/dev.py typecheck
Expected: strict TypeScript checks pass. Actual: player typecheck exited 2.
Exact compiler diagnostic (npm's machine-path footer omitted):

```text
src/engine/index.ts(299,57): error TS2339: Property 'ms' does not exist on type '{ on: "timer"; ms: number; } | { on: "studentAction"; }'.
  Property 'ms' does not exist on type '{ on: "studentAction"; }'.
```

Cause: repeated beat() calls prevent TypeScript narrowing advance by its on field.
Fix attempt 1: capture advance in one local constant, then narrow and access ms.
Files touched: packages/player/src/engine/index.ts. No contract or test edits.
Verification: rerun typecheck and the module/acceptance suites.
