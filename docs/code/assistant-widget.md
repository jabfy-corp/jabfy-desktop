# `src/AssistantWidget.tsx`

> **Rôle** — Widget prompt : envoie la demande à core, suit le run et affiche ses étapes. Disposition en mode chat : entrée en bas, résultat au centre.

176 lignes · statut : **actif**

## À retenir

- `submit` poste le prompt puis sonde `GET /prompts/{id}` chaque seconde jusqu'à un statut terminal (`TERMINAL_STATUSES`).
- `STEP_ICONS` l.5 donne un glyphe par étape du cycle de vie (`requested → approved/rejected → executed/failed`).
- Le bouton micro est grisé tant que `probeStt` est hors ligne, sondé toutes les 5 s — il s'activera tout seul le jour où STT existe.
- Sans run ni erreur, le centre affiche l'invite « send a message to control your home ».
- L'entrée est désactivée quand core est injoignable.

## Contenu (ligne → élément)

| ligne | élément | note |
|---|---|---|
| 5 | `STEP_ICONS` | glyphes d'étape |
| 19 | `AssistantWidget` | props : `coreOnline`, `model` |

## Relations

- **Utilise** : [core.ts](core-ts.md), [services.ts](services.md) (`probeStt`)
- **Utilisé par** : [App.tsx](app.md)
