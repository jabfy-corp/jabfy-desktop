# `src/TokenUsageWidget.tsx`

> **Rôle** — Courbe des tokens consommés par heure, alimentée par `/metrics/token-usage` de core.

198 lignes · statut : **actif**

## À retenir

- Les échantillons sont regroupés par heure pleine (`bucketTokenUsageByHour`) avant tracé — chaque point est une heure, pas un appel.
- SVG en `viewBox` fixe avec aire sous la courbe en dégradé et lignes de grille aux quartiles.
- L'en-tête affiche la consommation de la dernière heure (`N/h`), le pied le nombre d'appels et l'ajout le plus récent.
- Les timestamps invalides sont écartés plutôt que triés à zéro.

## Relations

- **Utilise** : [core.ts](core-ts.md) (`fetchTokenUsage`)
- **Utilisé par** : [App.tsx](app.md)
