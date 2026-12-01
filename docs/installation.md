# Installation et lancement

## Prérequis

- Node.js et npm
- Rust avec la cible MSVC (`x86_64-pc-windows-msvc`), via [rustup](https://rustup.rs)
- Visual Studio Build Tools (compileur C++), requis par Rust sur Windows
- jabfy-core qui tourne sur `127.0.0.1:8000` pour toute la partie connectée (voir la doc de jabfy-core)

## Installation

```bash
npm install
```

## Développement

```bash
npm run tauri:dev
```

Lance le serveur Vite (rechargement à chaud de l'interface) puis compile et démarre l'application Tauri. La première compilation Rust prend plusieurs minutes ; les suivantes sont incrémentales.

Pour ne lancer que l'interface dans un navigateur (sans les commandes Tauri, donc sans CPU/RAM) :

```bash
npm run dev
```

## Production

```bash
npm run tauri:build
```

Produit l'exécutable et l'installeur dans `src-tauri/target/release/`.

## Icône de l'application

L'icône (logo Jabfy noir sur carré blanc arrondi) se régénère à partir du vectoriel :

```bash
node scripts/gen-icon-from-svg.cjs   # écrit app-icon.png à partir de src/assets/jabfy-logo.svg
npx tauri icon app-icon.png          # régénère src-tauri/icons/ (ico, png, android…)
```

`app-icon.png` n'est pas versionné : il est recréé par le script. Après régénération, il faut recompiler (`cargo clean -p jabfy-desktop` si le cargo ne détecte pas le changement) pour que l'icône soit incorporée à l'exécutable.

## Vérification rapide

```bash
npx tsc --noEmit        # typage TypeScript
cargo check --manifest-path src-tauri/Cargo.toml   # compilation Rust
```
