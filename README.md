# jabfy-desktop

Tauri desktop application for Jabfy. The primary user-facing shell that wraps jabfy-core.

## Stack

- Tauri 2 (Rust core)
- React + TypeScript
- Vite

## Setup

```bash
npm install
```

Requires Rust (MSVC toolchain) and Visual Studio Build Tools on Windows.

## Development

```bash
npm run tauri:dev
```

Starts the Vite dev server and the Tauri application with hot reload. jabfy-core should be running on `127.0.0.1:8000` for the connected features.

## Build

```bash
npm run build
```

Builds the React app for production.

## Package

```bash
npm run tauri:build
```

Creates the executable and installer in `src-tauri/target/release/`.

## Documentation

Full documentation lives in [`docs/`](docs/README.md) and is synced to the Jabfy GitBook.
