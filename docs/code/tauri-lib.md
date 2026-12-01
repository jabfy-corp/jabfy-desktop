# `src-tauri/src/lib.rs`

> **Rôle** — Cœur Rust : expose CPU et RAM à l'interface, configure la fenêtre et force les coins arrondis Windows 11.

80 lignes · statut : **actif**

## À retenir

- `sysinfo::System` est construit avec **`System::new_all()`** et partagé dans un `Mutex` : `System::new()` n'enregistre aucun composant et la charge CPU serait éternellement nulle (piège réellement rencontré).
- `cpu_load` l.7 et `ram_load` l.14 rafraîchissent leurs mesures à chaque invocation (les widgets sondent chaque seconde) ; `ram_load` se protège d'une mémoire totale nulle.
- `apply_rounded_corners` l.52 appelle `DwmSetWindowAttribute` avec `DWMWA_WINDOW_CORNER_PREFERENCE` : Windows ne arrondit pas de lui-même une fenêtre sans décorations.
- Les effets de flou/transparence ne sont pas ici mais déclarés dans `tauri.conf.json` (`windowEffects` acrylic) — voir [build](build.md).

## Contenu (ligne → élément)

| ligne | élément | note |
|---|---|---|
| 7 | `cpu_load` | commande Tauri, % 0-100 |
| 14 | `ram_load` | commande Tauri, % 0-100 |
| 25 | `run` | construction de l'app, état partagé, enregistrement des commandes |
| 52 | `apply_rounded_corners` | API DWM Windows |

## Relations

- **Utilisé par** : `src-tauri/src/main.rs` (point d'entrée), [CpuWidget](cpu-widget.md) et [RamWidget](ram-widget.md) via `invoke`
