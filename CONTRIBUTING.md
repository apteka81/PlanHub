# Contributing to DayDock

Thank you for considering contributing to **DayDock**! Whether you are fixing a bug, refining UX, adding translations, or building a new module, your help is always welcome.

## Guiding Principles

- **Zero-Friction Base:** Keep core Calendar and Notes workflows clean, obvious, and uncluttered.
- **Progressive Disclosure:** Surface advanced options only when users opt into them.
- **Modular by Design:** Prefer building specialized workflows as toggleable modules in `src/core/plugins/` rather than coupling them to the core UI.
- **True Local-First:** Never require external accounts or cloud backends for core functionality.

## Local Development

### Prerequisites
- [Node.js](https://nodejs.org/) v20+
- Git

### Getting Started

```bash
git clone https://github.com/YOUR-USERNAME/PlanHub.git daydock
cd daydock
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Before Opening a Pull Request

1. Create a feature branch from `main` (e.g. `git checkout -b feat/my-module`).
2. Verify type safety and production build:
   ```bash
   npx tsc --noEmit
   npm run build
   ```
3. Check Light, Dark, and AMOLED themes as well as mobile responsiveness.
4. Keep UI copy clean and updated in `src/i18n/translations.ts` (English & Russian).

## Building Modules & Plugins

See [docs/PLUGINS.md](docs/PLUGINS.md) for the complete `DayDockPlugin` API reference and examples.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
