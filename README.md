# Frontend Framework Performance Comparison

The same business app (a product list of 50 rows by 53 columns with filters, pagination and a detail page) built nine times: **Angular**, **React**, **Svelte**, **Solid**, **Lit**, **Vue** and **Preact**, plus previews of two upcoming major versions, **Vue Vapor** and **Solid 2**. All nine render the same HTML and CSS, make the same API requests and use the same component structure, so the measurements compare the frameworks rather than the apps.

## Read the Analysis

- **November 2026 refresh:** [Frontend Framework Performance Comparison, November 2026](https://andrewrobi.dev/blog/frontend-framework-comparison-2026-11/)
- **December 2025 (first edition):** [andrewrobi.dev](https://andrewrobi.dev/blog/frontend-framework-comparison-2025-12/) | [Medium](https://medium.com/@drew.robi/frontend-framework-performance-comparison-382dbf20b9de) | [Markdown Version](Blog/Story.md)

## Results (November 2026)

The table of record is [composite-2026-11-record.md](performance-tests/results/composite-2026-11-record.md): composite scores, per-scenario medians, bundle sizes, datasets and caveats. Every change made for the refresh, and why, is in [REFRESH-CHANGELOG.md](REFRESH-CHANGELOG.md).

The composite is the geometric mean, across 8 scenarios, of each framework's median divided by the best ranked framework's median. 1.00 would mean fastest in every scenario; lower is better.

| Framework | Composite |
| --------- | --------- |
| Svelte | 1.13 |
| Preact | 1.13 |
| React | 1.18 |
| Lit | 1.27 |
| Vue | 1.27 |
| Solid | 1.28 |
| Angular | 1.43 |
| Solid 2 (preview, not ranked) | 1.25 |
| Vue Vapor (preview, not ranked) | 1.36 |

## Quick Start

### Prerequisites

- Node.js 24.22.2 (pinned in `.nvmrc`; pnpm downloads it if it is missing)
- pnpm 12.1.0

### Install Dependencies

```bash
pnpm install
```

### Start the Backend

```bash
cd Backend && pnpm run dev
```

The backend runs on `http://localhost:3001` and serves cached product data.

### Run an App (Development)

From the repository root:

```bash
pnpm dev:angular
pnpm dev:react
pnpm dev:svelte
pnpm dev:solid
pnpm dev:lit
pnpm dev:vue
pnpm dev:preact
pnpm dev:vue-vapor
pnpm dev:solid-2
```

### Run the Performance Tests

The tests run against production builds served together from `perf-dist/` on port 8888, with the backend running.

```bash
pnpm perf:build
```

```bash
pnpm perf:serve
```

```bash
cd performance-tests && pnpm test
```

Useful options (`pnpm test -- --help` lists them all):

| Option | What it does |
| ------ | ------------ |
| `-f, --framework <name>` | Test one framework (repeatable) |
| `-s, --scenario <name>` | Run one scenario (repeatable) |
| `-i, --iterations <n>` | Measured rounds per scenario |
| `--warmup <n>` | Discarded warm-up rounds per scenario |
| `--cold-browser` | Relaunch the browser before every run |
| `--seed <n>` | Replay a recorded framework order |

Each round shuffles the framework order, uses a fresh browser context per run and waits for an idle CPU before starting. Results are saved to `performance-tests/results/`.

### Build the Blog Demos

```bash
node scripts/build-demos.mjs
```

Builds the nine apps as embeddable demos under `demo-dist/` (ignored by git). The measured builds are not affected.

## Project Structure

```text
FrontEndComparison/
├── AngularFoodFacts/     # Angular
├── ReactFoodFacts/       # React (React Compiler)
├── SvelteFoodFacts/      # SvelteKit / Svelte 5
├── SolidFoodFacts/       # Solid 1.9
├── LitFoodFacts/         # Lit
├── VueFoodFacts/         # Vue
├── PreactFoodFacts/      # Preact
├── VueVaporFoodFacts/    # Vue 3.6 Vapor mode (preview)
├── Solid2FoodFacts/      # Solid 2.0 (preview)
├── Backend/              # Node.js API server
├── shared-types/         # TypeScript types and list-state helpers shared by all apps
├── shared-data/          # Cached product data (JSON)
├── performance-tests/    # Playwright-based test runner and results
├── scripts/              # Demo build script
└── Blog/                 # December 2025 post, charts and raw data
```

## Framework Versions

| Framework | Version | Router | Build Tool |
| --------- | ------- | ------ | ---------- |
| Angular | 22.2.4 | Angular Router | Angular CLI 22.2.5 (esbuild) |
| React | 19.3.1 (React Compiler 1.0.0) | React Router 8.5.1 | Vite 8.3.5 |
| Svelte | 5.57.3 | SvelteKit 3.1.1 | Vite 8.3.5 |
| Solid | 1.9.18 | @solidjs/router 1.0.1 | Vite 8.3.5 |
| Lit | 3.3.3 | Own router (Lit has no official one) | Vite 8.3.5 |
| Vue | 3.5.45 | Vue Router 5.4.0 | Vite 8.3.5 |
| Preact | 11.1.1 | preact-iso 2.12.2 | Vite 8.3.5 |
| Vue Vapor (preview) | 3.6.0-rc.14 | Vue Router 5.4.0 | Vite 8.3.5 |
| Solid 2 (preview) | 2.0.0-rc.21 | @solidjs/router 2.0.0-next.44 | Vite 8.3.5 |

Tests ran on Playwright 1.64.1 with Chromium 156.

## License

MIT
