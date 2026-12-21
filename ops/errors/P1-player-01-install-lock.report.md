# P1-player-01 development-server file lock

Command: npm ci
Expected: clean dependency installation succeeds.
Actual: npm returned EPERM while unlinking the loaded native Rolldown module.
Diagnostic, with machine paths normalized to workspace-relative form:

```text
npm error code EPERM
npm error syscall unlink
npm error path node_modules/@rolldown/binding-win32-x64-msvc/rolldown-binding.win32-x64-msvc.node
npm error errno -4048
```

Cause: this task's Vite preview server was still using the native module.
Fix attempt 1: verified and stopped only that server's node process, then reran
npm ci. The independent static file server and built preview remain available.
Files touched: dependency installation only; no source change required.
Verification: clean install and the required full command sequence.
