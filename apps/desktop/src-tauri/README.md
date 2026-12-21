# Native desktop shell

**Owner:** Majid

`src/main.rs` opens the local Tauri window. `tauri.conf.json` embeds the production web build; no external website or system shell plugin is used. The NSIS per-user installer includes the offline WebView2 runtime installer. The native shell does not imply authentication, Progress or training sidecar completion.

## Files
- `Cargo.toml`, `build.rs`: pinned Rust dependencies and resource build.
- `src/main.rs`: native entry point.
- `icons/icon.ico`: Windows icon derived from the supplied LearnAI brand asset.
- `tauri.conf.json`: window, CSP, local assets and installer.

Build with `python tools/dev.py build-desktop` or use the Windows PR artifact. Local development needs Rust and Microsoft C++ Build Tools. See the desktop README for verification.
