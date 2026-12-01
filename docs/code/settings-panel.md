# `src/SettingsPanel.tsx`

> **Rôle** — Panneau de réglages : choix du modèle LLM parmi ceux vus par core, avec l'état de disponibilité du serveur de modèles.

48 lignes · statut : **actif**

## À retenir

- La liste vient de `GET /models` (remontée par [App.tsx](app.md) en props) — core interroge lui-même le serveur compatible OpenAI.
- Le choix est purement local au client : c'est le widget prompt qui envoie le modèle choisi à chaque requête.

## Relations

- **Utilisé par** : [App.tsx](app.md)
