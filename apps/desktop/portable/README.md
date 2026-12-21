# Native preview location

Extract the `LearnAI-Portable-Windows-x64` Actions artifact here. It contains `learnai-desktop.exe`, a native Tauri application with bundled frontend assets. Run the root `run-desktop.bat` to open it. It uses the installed Microsoft WebView2 runtime and does not require Node or Rust for playback.

The portable executable is a snapshot of its build commit. Download a newer artifact to see later code changes. For automatic code updates while developing, use `run-desktop.bat --dev` after installing Rust and the Visual Studio C++ build tools. The full installer artifact remains available separately.

Executables and local app data are not committed to the source repository.
