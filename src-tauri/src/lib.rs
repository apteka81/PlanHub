mod calendar_import;
mod obsidian;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_http::init())
        .invoke_handler(tauri::generate_handler![
            obsidian::discover_obsidian_vaults,
            obsidian::read_vault_markdown_files,
            obsidian::sync_folder_workspace,
            calendar_import::discover_linux_calendars,
            calendar_import::read_text_file_raw,
        ])
        .run(tauri::generate_context!())
        .expect("error while running DayDock Tauri application");
}
