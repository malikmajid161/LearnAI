# Automatic student connection

Active builder: Khuzaima. Owner requested that students open their executable and connect automatically on the teacher's Wi-Fi without opening a browser or entering a link. Owner authorized publication to main and refreshed executable delivery.

The desktop Student screen searches and connects automatically, retries when the teacher starts later, and offers a clear retry button and same-Wi-Fi guidance. Manual address entry remains an optional fallback inside the app. Teacher controls remain available during discovery. Saved addresses are rediscovered at the desktop sign-in screen to handle an IP change.

The bundled server answers a fixed local UDP discovery query with a service marker only. The desktop validates its HTTP health before using it. A bounded local subnet scan remains the fallback when broadcast is blocked. School codes, account data and records are not broadcast. No requirements-baseline documents are changed.

Validation passed: `python tools/dev.py test` (171 frontend, 13 training and 45 access tests), application TypeScript check, production build, UDP/HTTP verification test and frozen-runtime discovery smoke check. `make` remains unavailable on this host; the Python command is its test target. Production build has the existing large-chunk warnings.

English and Urdu Chrome checks at 360px verified waiting/retry guidance, stale-address replacement, automatic connection and no unexpected console errors or horizontal overflow. Real registration/login, 20-picture training and account isolation also passed using automatic discovery. Two isolated packaged Electron 0.2.1 instances verified actual native IPC, the teacher's bundled server, UDP discovery and the student's automatic login screen without browser/address entry or renderer exceptions. These were separate instances on the same physical computer.

 Physical Wi-Fi client isolation and Windows firewall behavior on a second laptop remain unverified.
