# `src/CallsHeatmapWidget.tsx`

> **Rôle** — Heatmap mensuelle du nombre d'appels LLM par jour, style contributions GitHub : lignes = jours de la semaine, colonnes = semaines.

134 lignes · statut : **actif**

## À retenir

- Les échantillons de `/metrics/token-usage` sont comptés par jour local (`countCallsPerDay`) — un appel LLM = un échantillon.
- La grille est alignée sur le mois courant : cellules vides (`spacer`) avant le 1er et après la fin du mois, semaines commençant le lundi.
- L'intensité est relative au **maximum du mois** (pas à l'historique complet) en quatre niveaux d'opacité de l'accent (25/45/70/100 %).
- Attention : les échantillons de core sont en mémoire — la heatmap repart à zéro quand core redémarre.

## Contenu (ligne → élément)

| ligne | élément | note |
|---|---|---|
| ~20 | `countCallsPerDay` | comptage par date locale |
| ~33 | `level` | intensité 0-4 relative au max |
| ~60 | construction du mois | semaines × jours de semaine |

## Relations

- **Utilise** : [core.ts](core-ts.md) (`fetchTokenUsage`)
- **Utilisé par** : [App.tsx](app.md)
