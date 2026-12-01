# `src/RamWidget.tsx`

> **Rôle** — Jauge RAM, copie visuelle exacte de la jauge CPU (même arc 240°, mêmes transitions), étiquette « RAM ».

69 lignes · statut : **actif**

## À retenir

- Sonde la commande Tauri `ram_load` chaque seconde, qui rafraîchit la mémoire dans le même `sysinfo::System` partagé que le CPU.
- Partage les classes CSS `cpu-*` avec la jauge CPU — une rencontre future possible vers des classes `gauge-*` génériques.

## Relations

- **Utilise** : commande Tauri `ram_load` ([lib.rs](tauri-lib.md))
- **Utilisé par** : [App.tsx](app.md)
