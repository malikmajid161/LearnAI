#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use std::sync::Mutex;
use tauri::Manager;
use tauri_plugin_shell::{ShellExt, process::CommandChild};

struct Backend(Mutex<Option<CommandChild>>);

fn main() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let (mut events, child) = app.shell().sidecar("learnai-backend")?.spawn()?;
            app.manage(Backend(Mutex::new(Some(child))));
            tauri::async_runtime::spawn(async move { while events.recv().await.is_some() {} });
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("LearnAI could not start");
    app.run(|handle, event| {
        if let tauri::RunEvent::Exit = event {
            if let Some(child) = handle.state::<Backend>().0.lock().unwrap().take() {
                let _ = child.kill();
            }
        }
    });
}
