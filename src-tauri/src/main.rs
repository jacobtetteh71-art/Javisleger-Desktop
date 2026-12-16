// JavisLedger desktop backend (Rust).
//
// Rust is memory-safe by design: this file cannot read or write memory it does not own.
// It only does two things: save the ledger to one JSON file in the app's private data
// folder, and load it back. Writes go to a temporary file first and are then renamed,
// so a crash during a save cannot leave a half-written ledger behind.

// Hide the console window on Windows release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;
use std::path::PathBuf;

use tauri::{AppHandle, Manager};

const LEDGER_FILE: &str = "ledger.json";

/// Full path to the ledger file, creating the data folder if it does not exist yet.
fn ledger_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Could not find the app data folder: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Could not create the data folder: {e}"))?;
    Ok(dir.join(LEDGER_FILE))
}

/// Returns the saved ledger as text, or an empty string when nothing has been saved yet.
#[tauri::command]
fn load_ledger(app: AppHandle) -> Result<String, String> {
    let path = ledger_path(&app)?;
    if !path.exists() {
        return Ok(String::new());
    }
    fs::read_to_string(&path).map_err(|e| format!("Could not read the ledger: {e}"))
}

/// Saves the ledger text. Writes a temporary file first, then replaces the real file.
#[tauri::command]
fn save_ledger(app: AppHandle, data: String) -> Result<(), String> {
    let path = ledger_path(&app)?;
    let tmp = path.with_extension("json.tmp");
    fs::write(&tmp, data.as_bytes()).map_err(|e| format!("Could not write the ledger: {e}"))?;
    fs::rename(&tmp, &path).map_err(|e| format!("Could not save the ledger: {e}"))
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![load_ledger, save_ledger])
        .run(tauri::generate_context!())
        .expect("error while running JavisLedger");
}
