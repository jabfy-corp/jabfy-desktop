# `src/core.ts`

> **Rôle** — Client HTTP de jabfy-core : types de l'API et fonctions de requête utilisées par tous les widgets connectés.

114 lignes · statut : **actif**

## À retenir

- `CORE_BASE_URL` l.1 est fixé à `http://localhost:8000` — core et desktop sont supposés tourner sur la même machine.
- `request<T>` enveloppe `fetch` : réponse non-200 → `Error` avec le corps du message.
- `fetchHealth` est la seule fonction qui retourne un booléen au lieu de lever : elle sert de sonde de connexion.
- `TERMINAL_STATUSES` l.64 (`completed`, `failed`, `rejected`, `no_action`) arrête le sondage des runs côté widget prompt.
- `CoreState` l.95 ne retient que `mqtt_connected` (voyant du bus) ; `entities` n'est pas exploité.

## Contenu (ligne → élément)

| ligne | élément | note |
|---|---|---|
| 3-62 | interfaces `ModelsResponse`, `Run`, `RunStep`, `TokenUsageSample`, `TokenUsageResponse`, `HomeDevice`, `HomeContext` | contrats de l'API core |
| 74 | `fetchHealth` | booléen, sert de sonde |
| 83-102 | `fetchModels`, `fetchTokenUsage`, `fetchHome`, `fetchState` | lectures |
| 104 | `sendPrompt` | `POST /prompt` |
| 112 | `fetchRun` | `GET /prompts/{id}` |

## Relations

- **Utilisé par** : [App.tsx](app.md), [services.ts](services.md), [AssistantWidget](assistant-widget.md), [TokenUsageWidget](token-usage-widget.md), [CallsHeatmapWidget](calls-heatmap-widget.md), [DevicesWidget](devices-widget.md)
