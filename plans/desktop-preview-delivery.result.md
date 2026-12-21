# Native desktop preview delivery

Status: build in progress; native execution pending. Owner: Majid.

GitHub checked on 30 November 2026. No newly pushed Khuzaima commit or open PR was visible in this repository. Do not infer his local work is absent. Planner PR #19 contains independent corrections to stale Chapter-3-unavailable tests; it has not been merged here and those tests were not edited.

Added a portable release executable artifact alongside the full offline NSIS installer. Updated run-desktop.bat to open a built, extracted or installed native app before trying development. Added --dev for live development. The launcher never downloads remote code. Portable snapshot and live development limitations are documented.

Local prerequisites: Microsoft WebView2 158.0.4370.45 present; Rust/cargo absent. Invoking the batch launcher without a built executable prints the expected artifact/prerequisite instructions and exits 1 rather than claiming startup.

Desktop typecheck and production frontend build passed. Contracts acceptance 9/9; player acceptance 10/10. Build retains its known large-chunk warning. Previous full-installer transfer failed with a TLS handshake timeout; alternate transfer also failed. New workflow run 46444614522 builds a much smaller portable artifact for native verification. Native app is not yet claimed running.
