# FR-ACC-009

Active builder: Khuzaima.

The upstream 30-second lock is retained. Remaining seconds use ceiling without reporting 31 seconds. The sign-in form counts down and enables retry on expiry. Password/PIN visibility uses the shared eye artwork requested by the owner. Tests cover exact expiry, reset after successful login, and eye toggling.

Validation: application TypeScript check, Python test target and production build passed in this isolated checkout. The Makefile test command is python tools/dev.py test; make is unavailable on this Windows host. New tests passed. Final integrated 360px English/Urdu browser checks passed; see school-desktop-delivery.RESULT.md for scope and limitations. No full requirements compliance is claimed. Requirements-baseline documents are unchanged.
