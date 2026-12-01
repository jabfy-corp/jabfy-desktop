# jabfy-desktop — carte des fichiers

> Le client principal : un tableau de bord à widgets dans une fenêtre Tauri transparente, relié à jabfy-core.

Tests : [tests](../tests.md) · build : [build et configuration](build.md)

## Schéma

```mermaid
flowchart LR
  main[main.tsx] --> app[App.tsx]
  app --> grid[WidgetGrid.tsx]
  grid --> aw[AssistantWidget.tsx]
  grid --> hu[CallsHeatmapWidget.tsx]
  grid --> tu[TokenUsageWidget.tsx]
  grid --> sv[ServiceWidget.tsx]
  grid --> cpu[CpuWidget.tsx]
  grid --> ram[RamWidget.tsx]
  grid --> tts[TtsWidget.tsx]
  app --> dv[DevicesWidget.tsx]
  app --> sp[SettingsPanel.tsx]
  aw --> core[core.ts]
  hu --> core
  tu --> core
  dv --> core
  sv --> services[services.ts]
  services --> core
  cpu -->|invoke| lib[lib.rs<br/>Rust]
  ram -->|invoke| lib
  core -->|HTTP| CORE[(jabfy-core)]
```

## À lire d'abord

1. [src/App.tsx](app.md) — la coquille : barre de titre, onglets, thème, mise en page de la grille et position des widgets.
2. [src/core.ts](core-ts.md) — le client HTTP de jabfy-core : tous les types et endpoints consommés.
3. [src/AssistantWidget.tsx](assistant-widget.md) — le widget central : envoi du prompt et suivi du run.
4. [src/services.ts](services.md) — les sondes de statut des services (guard, bus, TTS, STT).
5. [src-tauri/src/lib.rs](tauri-lib.md) — le cœur Rust : commandes CPU/RAM et coins arrondis DWM.
6. [src/WidgetGrid.tsx](widget-grid.md) — la grille de cellules 128 px et son positionnement explicite.

## Tous les fichiers

### `src` — interface React

| fichier | rôle |
|---|---|
| [main.tsx](main-tsx.md) | point d'entrée React |
| [App.tsx](app.md) | coquille, onglets, thème, grille |
| [core.ts](core-ts.md) | client HTTP de jabfy-core |
| [services.ts](services.md) | sondes de statut des services |
| [WidgetGrid.tsx](widget-grid.md) | grille de widgets |
| [AssistantWidget.tsx](assistant-widget.md) | prompt et suivi du run |
| [CallsHeatmapWidget.tsx](calls-heatmap-widget.md) | heatmap des appels par jour |
| [TokenUsageWidget.tsx](token-usage-widget.md) | tokens par heure |
| [ServiceWidget.tsx](service-widget.md) | strip de statut des services |
| [CpuWidget.tsx](cpu-widget.md) | jauge CPU |
| [RamWidget.tsx](ram-widget.md) | jauge RAM |
| [TtsWidget.tsx](tts-widget.md) | visualiseur vocal simulé |
| [DevicesWidget.tsx](devices-widget.md) | inventaire des appareils |
| [SettingsPanel.tsx](settings-panel.md) | choix du modèle |
| [JabfyLogo.tsx](jabfy-logo.md) | logo vectoriel de la barre de titre |
| [index.css](index-css.md) | design system complet (variables, thèmes, widgets) |

### `src-tauri` — cœur Rust

| fichier | rôle |
|---|---|
| [src/lib.rs](tauri-lib.md) | commandes `cpu_load` / `ram_load`, coins arrondis, effets de fenêtre |
| [build et configuration](build.md) | `tauri.conf.json`, `Cargo.toml`, `package.json`, capacités, script d'icône |
