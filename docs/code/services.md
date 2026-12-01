# `src/services.ts`

> **Rôle** — Sondes de statut des services de l'écosystème, partagées entre le strip de services et les widgets qui dépendent d'un service.

16 lignes · statut : **actif**

## À retenir

- `probeGuard` = santé de core, parce que jabfy-guard vérifie les commandes **dans le process** de core en V1 : sa vivacité est celle de core.
- `probeBus` lit `mqtt_connected` dans `GET /state` : seule sonde avec un signal indépendant réel.
- `probeOffline` (TTS et STT) retourne toujours `false` : ces services n'existent pas encore. Le jour où ils ont un port HTTP, on remplace uniquement cette fonction — le strip et le bouton micro s'allument sans autre changement.
- `probeStt` l.16 est exporté pour le bouton micro du widget prompt.

## Relations

- **Utilise** : [core.ts](core-ts.md)
- **Utilisé par** : [App.tsx](app.md) (strip de services), [AssistantWidget](assistant-widget.md) (bouton micro)
