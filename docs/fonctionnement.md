# Fonctionnement interne

## Structure générale

Deux mondes reliés par le pont de commandes Tauri :

- **Interface** : React + TypeScript servi par Vite, dans `src/`. Toute la logique de présentation, les sondes HTTP vers jabfy-core et les animations y vivent.
- **Cœur Rust** : dans `src-tauri/src/`. Il expose les informations système que le moteur web ne peut pas lire (CPU, RAM) et applique les effets de fenêtre natifs.

## Fenêtre

La fenêtre est déclarée dans `tauri.conf.json` : sans décorations, transparente, avec l'effet système **acrylic** de Windows 11 (`windowEffects`). Le flou d'arrière-plan est donc natif — un `backdrop-filter` CSS ne peut pas flouter ce qui se trouve derrière la fenêtre dans WebView2. Les coins arrondis ne sont pas appliqués automatiquement par Windows sur une fenêtre sans bordure : `apply_rounded_corners` dans `lib.rs` force `DWMWA_WINDOW_CORNER_PREFERENCE` via l'API DWM. Une fausse barre de titre en HTML fournit la zone de déplacement (`data-tauri-drag-region`), le logo, l'indicateur de connexion à core et le bouton de fermeture.

## Tableau de bord à widgets

L'onglet d'accueil est une grille de cellules de 128 px (`WidgetGrid`). Chaque widget déclare sa position (`column`, `row`) et sa taille en cellules (`columns`, `rows`). La mise en page bascule entre deux géométries selon la largeur de la fenêtre (large à partir de 1200 px, étroite sinon) via une media query en React.

Widgets actuels :

| Widget | Taille | Données |
|---|---|---|
| Prompt | 3×2 | `POST /prompt` puis suivi du run par `GET /prompts/{id}` chaque seconde |
| Appels / jour | 2×2 | `GET /metrics/token-usage`, appels regroupés par jour du mois courant |
| Services | 1×2 | sondes déclarées dans `services.ts` (guard = santé de core, bus = `mqtt_connected` de `/state`, TTS/STT = hors ligne en attendant les services) |
| CPU / RAM | 1×1 chacun | commandes Tauri `cpu_load` / `ram_load` (`sysinfo`) |
| Tokens / heure | 2×1 | `GET /metrics/token-usage`, regroupé par heure |
| TTS | 2×2 | aucune : visualiseur **simulé** en attendant le service TTS |

## Onglets

Accueil (grille), appareils (inventaire complet de la maison simulée, lu dans `/simulation/home`), puis trois espaces réservés vides : appels téléphoniques, emails, règles d'automatisation. Les réglages (choix du modèle) et le basculeur de thème sont en bas de la barre latérale.

## Thème

Clair et sombre sont pilotés par des variables CSS (`data-theme` sur la racine). Le choix est persisté dans `localStorage` et suit sinon la préférence système. Toutes les couleurs passent par les variables — y compris l'accent bleu partagé par les widgets.

## Jauge CPU/RAM et système

`sysinfo::System` est partagé dans un `Mutex` côté Rust. Les commandes rafraîchissent les mesures à chaque appel (une fois par seconde par widget). Détail important : `System::new()` n'enregistre aucun composant — il faut `System::new_all()` pour que les CPU existent et que le calcul de charge soit non nul.

## Visualiseur TTS

Le « globe vocal » est entièrement simulé : une machine à états alterne des rafales de parole (modulées par des syllabes à ~4 Hz et des trous entre les mots) et des silences, avec attaque rapide et relâchement lent. Trois anneaux de forme d'onde tournent à des vitesses différentes autour du centre, déformés radialement par l'amplitude. Quand le service TTS existera, seule la source d'amplitude changera.
