# jabfy-desktop — build et configuration

| fichier | ce qu'il fait |
|---|---|
| `package.json` | scripts : `dev` (vite seul), `tauri:dev` (vite + app), `tauri:build` (production), `lint` ; dépendances `@tauri-apps/api` 2.13, React 18, `sharp` pour l'icône. |
| `vite.config.ts` | serveur Vite pour Tauri (port fixe 5173, hmr adapté). |
| `tsconfig.json` / `tsconfig.node.json` | typage strict de l'interface et de la config vite. |
| `src-tauri/Cargo.toml` | crate `tauri` 2.13, `sysinfo` pour CPU/RAM, `windows` API Win32 pour DWM. |
| `src-tauri/tauri.conf.json` | fenêtre : transparente, sans décorations, `windowEffects` acrylic Windows 11, icônes ; URL de dev et dist de build. |
| `src-tauri/capabilities/default.json` | permissions minimales du webview (fenêtre principale). |
| `src-tauri/src/main.rs` | point d'entrée de 6 lignes qui appelle `lib.rs::run()`. |
| `src-tauri/icons/` | icônes générées (ico, png, android) — ne pas éditer à la main. |
| `scripts/gen-icon-from-svg.cjs` | rasterise `src/assets/jabfy-logo.svg` sur un carré blanc arrondi (rayon 288/1024) avec `sharp`, puis `npx tauri icon` régénère `src-tauri/icons/`. |
| `index.html` | racine HTML du webview, fond transparent obligatoire. |
| `.github/workflows/` | validation de PR liée à une issue, conventions de l'organisation. |

## Points de vigilance

- Après régénération des icônes, `cargo clean -p jabfy-desktop` est nécessaire si cargo ne relance pas la compilation : l'icône est incorporée à l'exécutable au moment du build.
- Le port 5173 est fixe : une instance vite orpheline empêche le lancement suivant (vérifier avant de relancer).
