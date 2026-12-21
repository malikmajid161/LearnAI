// Opens the LearnAI window using bundled course resources. Owner: Majid.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("LearnAI could not start the desktop application");
}
