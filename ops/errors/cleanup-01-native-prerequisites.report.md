# Native build prerequisites
Command: npm run desktop:info --workspace @learnai/desktop
Expected: identify prerequisites before a local native build.
Actual relevant output:
```
WebView2: 158.0.4370.33
Couldn't detect any Visual Studio or VS Build Tools instance with MSVC and SDK components.
rustc: not installed!
Cargo: not installed!
rustup: not installed!
```
Resolution path: preserve Tauri; use windows-latest installer workflow with Rust installed there. Do not switch runtime or install large local build tools without need. No local native build/install success claimed. Windows hardware and offline installer smoke tests remain separate.
