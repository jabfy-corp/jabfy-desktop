# `src/DevicesWidget.tsx`

> **Rôle** — Inventaire des appareils de la maison simulée : nom, pièce et état courant sous forme de puces, dans l'onglet appareils.

75 lignes · statut : **actif**

## À retenir

- Lit `GET /simulation/home` de core, qui découvre lui-même l'inventaire auprès de jabfy-simulation.
- Les états sont rendus en puces ; les capteurs (lecture seule) sont en italique.
- Sans simulateur ni core, la liste est vide — c'est attendu, pas une erreur.

## Relations

- **Utilise** : [core.ts](core-ts.md) (`fetchHome`)
- **Utilisé par** : [App.tsx](app.md)
