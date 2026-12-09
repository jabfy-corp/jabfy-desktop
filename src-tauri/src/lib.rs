use std::sync::Mutex;
use sysinfo::System;

struct CpuState(Mutex<System>);

#[tauri::command]
fn cpu_load(state: tauri::State<CpuState>) -> f32 {
    let mut system = state.0.lock().unwrap();
    system.refresh_cpu_usage();
    system.global_cpu_usage()
}

#[tauri::command]
fn ram_load(state: tauri::State<CpuState>) -> f32 {
    let mut system = state.0.lock().unwrap();
    system.refresh_memory();
    let total = system.total_memory();
    if total == 0 {
        return 0.0;
    }
    (system.used_memory() as f32 / total as f32) * 100.0
}

#[tauri::command]
async fn simulation_available(port: u16) -> bool {
    let Ok(client) = reqwest::Client::builder()
        .no_proxy()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(std::time::Duration::from_secs(3))
        .build()
    else {
        return false;
    };
    let url = format!("http://127.0.0.1:{port}/api/state");
    let Ok(response) = client.get(url).send().await else {
        return false;
    };
    response.status().is_success()
        && response
            .json::<serde_json::Value>()
            .await
            .is_ok_and(|state| state["devices"].is_array())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // System::new() registers no components at all — without new_all()
    // there are no CPU objects and usage reads 0 forever.
    let mut system = System::new_all();
    system.refresh_cpu_usage();

    tauri::Builder::default()
        .manage(CpuState(Mutex::new(system)))
        .invoke_handler(tauri::generate_handler![
            cpu_load,
            ram_load,
            simulation_available
        ])
        .setup(|app| {
            #[cfg(target_os = "windows")]
            {
                use tauri::Manager;
                if let Some(window) = app.get_webview_window("main") {
                    apply_rounded_corners(&window);
                }
            }
            let _ = app;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

/// Forces Windows 11 DWM rounded corners on the undecorated window.
/// Without this, borderless windows render as a sharp rectangle.
#[cfg(target_os = "windows")]
fn apply_rounded_corners(window: &tauri::WebviewWindow) {
    use raw_window_handle::{HasWindowHandle, RawWindowHandle};
    use std::ffi::c_void;

    const DWMWA_WINDOW_CORNER_PREFERENCE: u32 = 33;
    const DWMWCP_ROUND: u32 = 2;

    #[link(name = "dwmapi")]
    extern "system" {
        fn DwmSetWindowAttribute(
            hwnd: isize,
            dwattribute: u32,
            pvattribute: *const c_void,
            cbattribute: u32,
        ) -> i32;
    }

    if let Ok(RawWindowHandle::Win32(handle)) = window.window_handle().map(|h| h.as_raw()) {
        let preference: u32 = DWMWCP_ROUND;
        unsafe {
            DwmSetWindowAttribute(
                handle.hwnd.get(),
                DWMWA_WINDOW_CORNER_PREFERENCE,
                &preference as *const u32 as *const c_void,
                std::mem::size_of::<u32>() as u32,
            );
        }
    }
}

#[cfg(test)]
mod tests {
    use super::simulation_available;
    use std::io::{Read, Write};
    use std::net::TcpListener;

    #[test]
    fn probe_identifies_simulator_and_handles_offline_port() {
        for (body, expected) in [(r#"{"devices":[]}"#, true), (r#"{"status":"ok"}"#, false)] {
            let listener = TcpListener::bind("127.0.0.1:0").unwrap();
            let port = listener.local_addr().unwrap().port();
            let server = std::thread::spawn(move || {
                let (mut socket, _) = listener.accept().unwrap();
                let mut request = [0; 1024];
                let length = socket.read(&mut request).unwrap();
                assert!(request[..length].starts_with(b"GET /api/state "));
                write!(
                    socket,
                    "HTTP/1.1 200 OK\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                    body.len(),
                    body
                )
                .unwrap();
            });
            assert_eq!(
                tauri::async_runtime::block_on(simulation_available(port)),
                expected
            );
            server.join().unwrap();
            assert!(!tauri::async_runtime::block_on(simulation_available(port)));
        }
    }
}
