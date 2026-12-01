# `src/ServiceWidget.tsx`

> **Rôle** — Strip vertical de statut des services (TTS, STT, guard, bus) : une ligne par service, étiquette à gauche, pastille à droite. Contient aussi `EmptyWidget`, la cellule de remplissage en pointillés.

67 lignes · statut : **actif**

## À retenir

- Toutes les sondes sont lancées en parallèle (`Promise.all`) dans un seul cycle de 5 s.
- Trois états : `unknown` (pas encore de réponse, pastille neutre), `online` (pastille accent lumineuse), `offline` (pastille danger).
- La liste des services et leurs sondes est déclarée dans [services.ts](services.md), pas ici.

## Relations

- **Utilisé par** : [App.tsx](app.md)
