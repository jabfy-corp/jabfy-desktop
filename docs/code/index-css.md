# `src/index.css`

> **Rôle** — Design system complet de l'application : variables de thème clair/sombre, coquille, barre latérale, grille et styles de chaque widget.

1132 lignes · statut : **actif**

## À retenir

- Toutes les couleurs passent par les variables (`--accent`, `--panel-bg`, `--border`, `--text-*`, `--warning`, `--danger`…) définies par thème sur `[data-theme]` — aucune couleur en dur dans les composants.
- L'accent est le bleu `#4f8df7` (sombre) / `#2563eb` (clair) ; le fond de la fenêtre est un voile translucide qui laisse voir le flou acrylique natif.
- Les classes des jauges s'appellent `cpu-*` alors qu'elles servent aussi à la RAM — un reste de la duplication, à généraliser en `gauge-*` un jour.
- `.widget-label` est le style partagé des titres de widgets (`PROMPT`, `CALLS / DAY`…) : 10 px, graisse 600, petites capitales espacées.

## Sections principales

| section | contenu |
|---|---|
| variables et thèmes | couleurs clair/sombre, ombres, focus |
| coquille | fenêtre, barre de titre (zone de drag), barre latérale, onglets |
| grille | `widget-grid`, `widget-cell` |
| widgets | `cpu-*`, `services-*`, `heatmap-*`, `tts-*`, `token-*`, `devices-*`, panneau prompt |
| divers | panneau de réglages, onglets vides, badges de statut de run |
