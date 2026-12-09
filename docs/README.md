# jabfy-desktop

jabfy-desktop est le client principal de Jabfy sur ordinateur. C'est une application **Tauri 2** (cœur Rust, interface React + TypeScript dans le moteur web du système) qui communique avec jabfy-core : elle envoie les demandes de l'utilisateur, suit leur exécution et donne une vue d'ensemble de l'état du système dans un tableau de bord de widgets.

Les clients ne portent aucune logique de décision : tout passe par l'API de jabfy-core.

## Rôle dans l'architecture

```mermaid
flowchart LR
    U[Utilisateur] -->|prompt, voix à venir| D[jabfy-desktop<br/>Tauri + React]
    D -->|POST /prompt, GET /prompts/id| C[jabfy-core<br/>FastAPI]
    D -->|GET /state, /metrics/token-usage, /simulation/home| C
    R[Rust sysinfo] -->|CPU, RAM| D
```

| Communique avec | Comment | Sens |
|---|---|---|
| jabfy-core | HTTP/JSON sur `127.0.0.1:8000` (endpoints `/prompt`, `/prompts/{id}`, `/health`, `/models`, `/state`, `/metrics/token-usage`, `/simulation/home`) | sortant |
| Système (CPU, RAM) | commandes Tauri `cpu_load` / `ram_load` via la crate `sysinfo` | interne |

## Pages

- [Installation et lancement](installation.md)
- [Fonctionnement interne](fonctionnement.md)
- [Interfaces](interfaces.md)
- [Documentation du code, fichier par fichier](code/README.md)
- [Tests](tests.md)

## État actuel et limites

L'application est un tableau de bord à widgets : prompt vers core, appareils de la maison simulée, consommation de tokens, CPU/RAM, statut des services (TTS, STT, guard, bus) et visualiseur TTS.

- La fenêtre est transparente avec flou acrylique Windows 11, sans décorations natives : le rendu de ces effets dépend du système.
- L’onglet **Maison 3D** affiche le simulateur local avec le thème du Desktop. Dans Configuration, régler son port si Deploy utilise une autre valeur que 8080.
- L’assistant affiche la réponse de Core et peut la lire à voix haute. Le voyant TTS interroge Core et le visualiseur suit la lecture. La sonde STT reste à intégrer.
- L'onglet appareils lit l'inventaire de jabfy-simulation via core ; rien n'est affiché si le simulateur ne tourne pas.
- Les onglets appels téléphoniques, emails et règles d'automatisation sont des espaces réservés vides.
- Aucun test automatisé pour l'instant : la vérification repose sur le typage TypeScript (`tsc`) et la compilation Rust.
