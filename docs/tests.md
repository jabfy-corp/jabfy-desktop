# Tests

## État actuel

Il n'y a pas encore de suite de tests automatisés dans jabfy-desktop. La vérification repose sur :

```bash
npx tsc --noEmit                                # typage statique de toute l'interface
cargo check --manifest-path src-tauri/Cargo.toml # compilation du cœur Rust
```

Le lint ESLint est configuré (`npm run lint`) avec les règles react-hooks et react-refresh.

## Vérification manuelle

Le parcours de bout en bout de référence, avec jabfy-core, jabfy-simulation, Mosquitto et un serveur de modèle qui tournent :

1. L'indicateur de la barre de titre passe en ligne quand core répond à `/health`.
2. Envoyer « allume la lampe du salon » dans le widget prompt : le run passe de `planning` à `completed` avec les étapes `requested → approved → executed`.
3. La lampe `salon_lamp` change d'état dans l'onglet appareils.
4. La jauge CPU monte pendant l'inférence du modèle ; les widgets « appels / jour » et « tokens / heure » comptent l'appel.

## Ce qu'il faudra tester

- Le client HTTP de `core.ts` (erreurs, statuts terminaux).
- La logique des widgets qui transforment des données : regroupement horaire des tokens, comptage par jour du mois, niveaux d'intensité de la heatmap.
- Les commandes Rust `cpu_load` / `ram_load` (bornes 0-100).
