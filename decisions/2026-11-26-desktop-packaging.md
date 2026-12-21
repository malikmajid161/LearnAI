# Native packaging approach
Status: unconfirmed

Keep the selected Tauri stack. Use pinned CLI/Rust crates, an NSIS per-user installer and bundled offline WebView2 setup. Build on windows-latest and upload a PR artifact rather than publish a release. No alternate runtime selected.

`tauri info` confirms local Rust/Cargo/MSVC prerequisites are missing; WebView2 exists. Native compilation therefore runs in CI. Actual installation, offline playback and i3/4 GB measurements remain release checks. Python service packaging is not implemented by the window shell and remains a required integration item.

Sources: https://v2.tauri.app/start/prerequisites/ and https://v2.tauri.app/distribute/windows-installer/
