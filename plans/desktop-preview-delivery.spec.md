# Native desktop preview delivery

Status: owner-authorized continuation, 30 November 2026. Owner: Majid.
Branch build/cleanup-01, PR #18. User requested checking GitHub collaboration first and completing the desktop shell so the native app can be inspected alongside development.

Keep Tauri and the existing installed WebView2 runtime. In addition to the full NSIS installer, publish the compiled release executable as a small portable artifact on each build. Do not replace the desktop app with a browser shortcut. Add a Windows launcher that starts an existing local release executable, then an installed app, and otherwise explains the developer prerequisite or artifact download route. Do not silently download or run remote binaries.

Paths: .github/workflows/desktop-windows.yml, desktop launch scripts, docs and results. No Khuzaima modules, contracts or acceptance tests. Preserve current branch work; inspect new remote changes without automatically merging others' work.

Verify launcher path handling, frontend build, GitHub installer/portable build, then launch the native executable and inspect the visible app if the artifact transfer succeeds. Report transfer failures and missing native tools honestly. Installer success alone is not native execution evidence.

Owner clarification: normal users launch the app from a branded LearnAI Desktop/Start Menu icon, never batch or source files. Add installer shortcuts and explicit branded setup/uninstaller icons. Developer-only portable setup may copy a verified local executable to LocalAppData and create the same shortcuts; do not expose developer commands as the student flow.
