# `src/App.tsx`

> **Rôle** — Coquille de l'application : barre de titre, navigation par onglets, thème clair/sombre, santé de core et mise en page de la grille de widgets.

380 lignes · statut : **actif**

## À retenir

- Le thème (`data-theme`) est posé sur la racine `.app` ; il est persisté dans `localStorage` et suit sinon `prefers-color-scheme` (l.22).
- `useMediaQuery` l.28 pilote la bascule entre mise en page large (≥ 1200 px, 8 colonnes) et étroite (5 colonnes).
- La santé de core est sondée toutes les 5 s (`fetchHealth` + `fetchModels`) ; la liste des modèles alimente les réglages.
- Chaque widget de la grille déclare `column`/`row`/`columns`/`rows` explicitement : la mise en page est entièrement écrite ici.
- Les onglets appels, emails et règles rendent un panneau « coming soon » partagé ; les réglages et le basculeur de thème sont en bas de la barre latérale.

## Contenu (ligne → élément)

| ligne | élément | note |
|---|---|---|
| 17 | `Theme` | `'light' \| 'dark'` |
| 18 | `Tab` | 6 onglets |
| 22 | `getInitialTheme` | localStorage puis préférence système |
| 28 | `useMediaQuery` | hook de media query réactive |
| 42 | `App` | composant racine |

## Relations

- **Utilise** : [core.ts](core-ts.md), [services.ts](services.md), tous les widgets, `@tauri-apps/api/window`
- **Utilisé par** : [main.tsx](main-tsx.md)
