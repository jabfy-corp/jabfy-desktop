# `src/TtsWidget.tsx`

> **Rôle** — Visualiseur vocal « globe » : test visuel en attendant le service TTS. Trois anneaux d'onde remplis tournent autour d'un centre, déformés par une amplitude de parole simulée.

114 lignes · statut : **actif (simulation)**

## À retenir

- La parole est simulée par une machine à états (`tickSimulation`) : rafales de 0,9-2,7 s modulées par des syllabes à ~4 Hz avec des trous de mots, silences de 0,35-1,45 s, attaque rapide / relâchement lent.
- Chaque anneau (`RINGS`) a sa propre vitesse et direction de rotation, ses fréquences d'onde et son opacité — les formes se traversent au lieu de bouger ensemble.
- Le rayon de chaque point est `BASE_RADIUS + respiration + onde × amplitude` ; au repos le globe se contente de respirer doucement.
- Le rendu est recalculé toutes les 50 ms (72 points par anneau) — pas de transition CSS, l'enveloppe lissée fait le mouvement.
- Le jour où TTS existe, seule la source d'amplitude change : le pipeline de rendu reste.

## Contenu (ligne → élément)

| ligne | élément | note |
|---|---|---|
| ~20 | `SimState` | état de la simulation |
| ~30 | `tickSimulation` | machine à états de la parole |
| ~60 | `RINGS` | les trois anneaux (vitesse, fréquences, opacité) |
| ~70 | `ringPath` | construction du path SVG |
