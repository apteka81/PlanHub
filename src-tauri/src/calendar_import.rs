use serde::{Deserialize, Serialize};
use std::fs;
#[cfg(not(target_os = "android"))]
use std::path::Path;
#[cfg(not(target_os = "android"))]
use walkdir::WalkDir;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DiscoveredCalendar {
    pub id: String,
    pub name: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub account_name: Option<String>,
    pub source: String,
    pub color: String,
    pub event_count: usize,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub path: Option<String>,
}

#[cfg(not(target_os = "android"))]
fn count_ics_events(content: &str) -> usize {
    content
        .lines()
        .filter(|line| line.trim().eq_ignore_ascii_case("BEGIN:VEVENT"))
        .count()
}

#[cfg(not(target_os = "android"))]
fn scan_ics_directory(
    base_dir: &Path,
    source: &str,
    account_label: &str,
    color: &str,
    out: &mut Vec<DiscoveredCalendar>,
) {
    if !base_dir.is_dir() {
        return;
    }

    for entry in WalkDir::new(base_dir)
        .max_depth(5)
        .follow_links(false)
        .into_iter()
        .filter_map(|e| e.ok())
    {
        if !entry.file_type().is_file() {
            continue;
        }
        let is_ics = entry
            .path()
            .extension()
            .and_then(|ext| ext.to_str())
            .map(|ext| ext.eq_ignore_ascii_case("ics"))
            .unwrap_or(false);
        if !is_ics {
            continue;
        }

        if let Ok(content) = fs::read_to_string(entry.path()) {
            let event_count = count_ics_events(&content);
            if event_count == 0 {
                continue;
            }

            let path_str = entry.path().to_string_lossy().to_string();
            let parent_name = entry
                .path()
                .parent()
                .and_then(|p| p.file_name())
                .and_then(|n| n.to_str())
                .unwrap_or("");
            let file_stem = entry
                .path()
                .file_stem()
                .and_then(|n| n.to_str())
                .unwrap_or("Calendar");

            let display_name = if file_stem.eq_ignore_ascii_case("calendar") && !parent_name.is_empty() {
                format!("{} ({})", account_label, parent_name)
            } else {
                file_stem.to_string()
            };

            out.push(DiscoveredCalendar {
                id: format!("{}-{}", source, out.len()),
                name: display_name,
                account_name: Some(account_label.to_string()),
                source: source.to_string(),
                color: color.to_string(),
                event_count,
                path: Some(path_str),
            });
        }
    }
}

#[tauri::command]
pub fn discover_linux_calendars() -> Result<Vec<DiscoveredCalendar>, String> {
    #[allow(unused_mut)]
    let mut calendars: Vec<DiscoveredCalendar> = Vec::new();

    #[cfg(not(target_os = "android"))]
    {
        if let Some(home) = dirs::home_dir() {
            // 1. Evolution / GNOME Calendar local & cached calendars
            scan_ics_directory(
                &home.join(".local/share/evolution/calendar"),
                "evolution",
                "GNOME / Evolution",
                "#6366f1",
                &mut calendars,
            );

            // 2. KDE KOrganizer / Akonadi local calendars
            scan_ics_directory(
                &home.join(".local/share/korganizer"),
                "korganizer",
                "KDE KOrganizer",
                "#0ea5e9",
                &mut calendars,
            );
            scan_ics_directory(
                &home.join(".local/share/local-calendar"),
                "korganizer",
                "Local Calendar",
                "#10b981",
                &mut calendars,
            );

            // 3. Mozilla Thunderbird exported/local ICS calendars
            scan_ics_directory(
                &home.join(".thunderbird"),
                "thunderbird",
                "Thunderbird",
                "#f59e0b",
                &mut calendars,
            );
        }
    }

    Ok(calendars)
}

#[tauri::command]
pub fn read_text_file_raw(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| format!("Failed to read {}: {}", path, e))
}
