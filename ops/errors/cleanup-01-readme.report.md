# cleanup-01 initial verification issue

Command: python tools/dev.py lint
Expected: layout, formatting and lint checks pass after documentation cleanup.
Actual layout output:

```
Layout check FAILED:
 - apps/desktop: README.md has no '**Owner:**' line
```
Cause: the rewritten desktop README used its heading for ownership instead of the layout check's required Owner marker. Restored the explicit marker. No tests changed.
