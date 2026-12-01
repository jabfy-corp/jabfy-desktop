# `src/CpuWidget.tsx`

> **Rôle** — Jauge CPU en forme de compteur : arc de 240° sans aiguille, pourcentage au centre, sondé chaque seconde.

70 lignes · statut : **actif**

## À retenir

- L'arc est un `<circle>` SVG avec `stroke-dasharray` plutôt qu'un `path` : la longueur du trait est alors **interpolable en CSS**, ce qui donne la transition glissée de 0,9 s entre deux lectures.
- Le cercle démarre à 3 h ; la rotation de 150° place le début de l'arc à la corne bas-gauche du compteur.
- La couleur suit la charge : accent < 60 %, avertissement ≥ 60 %, danger ≥ 85 % (classe `tone`).
- Hors runtime Tauri, `invoke` échoue silencieusement et la jauge reste à zéro.

## Relations

- **Utilise** : commande Tauri `cpu_load` ([lib.rs](tauri-lib.md))
- **Utilisé par** : [App.tsx](app.md)
