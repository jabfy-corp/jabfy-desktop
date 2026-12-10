# Interfaces

## Ce que jabfy-desktop consomme

### API HTTP de jabfy-core (`http://127.0.0.1:8000`)

| Endpoint | Usage |
|---|---|
| `GET /health` | voyant de connexion dans la barre de titre ; sonde du service guard |
| `GET /models` | liste des modèles pour le sélecteur des réglages |
| `POST /prompt` | envoi d'une demande utilisateur, retourne `{ prompt_id }` |
| `GET /prompts/{prompt_id}` | suivi du run (statut, étapes, explication), sondé chaque seconde jusqu'à un statut terminal |
| `GET /tts/health` | disponibilité du TTS via Core |
| `GET /prompts/{prompt_id}/audio` | lecture WAV de la réponse finale |
| `GET /state` | `mqtt_connected` pour le voyant du service bus |
| `GET /metrics/token-usage` | échantillons de tokens (timestamp, tokens par appel) pour les widgets « appels / jour » et « tokens / heure » |
| `GET /simulation/home` | inventaire des appareils pour l'onglet appareils |

Le client HTTP est `src/core.ts` : il enveloppe `fetch` avec une erreur propre sur réponse non-200.

### Commandes Tauri (pont Rust)

| Commande | Retour | Usage |
|---|---|---|
| `cpu_load` | `f32`, pourcentage 0-100 | jauge CPU, sondée chaque seconde |
| `ram_load` | `f32`, pourcentage 0-100 | jauge RAM, sondée chaque seconde |

Les commandes sont invoquées via `@tauri-apps/api/core` (`invoke`). Hors du runtime Tauri (navigateur), l'appel échoue et les jauges restent à zéro sans erreur visible.

### API fenêtre Tauri

`@tauri-apps/api/window` : fermeture de la fenêtre depuis la fausse barre de titre, et zone de déplacement via l'attribut `data-tauri-drag-region`.

## Ce que jabfy-desktop expose

Rien : c'est un client terminal. Aucun port, aucune commande destinée aux autres composants.

## Évolutions prévues

- Relier le voyant STT à une sonde du service de transcription.
- Le microphone du widget prompt s'activera quand la sonde STT passera en ligne.
- Le visualiseur TTS consommera l'amplitude audio réelle à la place de la simulation.
