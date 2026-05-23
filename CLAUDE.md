# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**ArgusTradeOps** — an on-prem trade-operations SaaS dashboard for monitoring Indian exchange activity (NSE, NFO, BSE, BFO): real-time metrics, glitch detection (sustained issues ≥ 5 minutes), incident/RCA workflows, evidence storage, and compliance reporting. The repo currently contains only a frontend; backend (REST + Keycloak), RCA engine (Python), and Kubernetes manifests are planned.

## Commands

All commands run from the `frontend/` directory:

```bash
npm run dev       # Vite dev server with HMR (http://localhost:5173)
npm run build     # tsc -b && vite build
npm run lint      # ESLint
npm run preview   # Serve the production build locally
```

No test runner is configured yet.

## Architecture

### Stack

React 19, TypeScript 6, Vite 8, Tailwind CSS 4 (via `@tailwindcss/vite`), React Router v7, Recharts, Lucide React icons, `clsx`, `date-fns`.

### Route map

All routes are nested under `AppShell`. Route → page component:

| Path | Page |
|------|------|
| `/` | `OverviewDashboard` |
| `/me` | `MyDashboard` |
| `/latency` | `LatencyDashboard` |
| `/queues` | `QueueMonitoring` |
| `/incidents` | `Incidents` |
| `/rca` | `RCAReports` |
| `/compliance` | `ComplianceAudit` |
| `/vapt` | `VAPTTracker` |
| `/dr-bcp` | `DRBCPStatus` |
| `/changes` | `ChangeManagement` |
| `/capacity` | `CapacityPlanning` |
| `/evidence` | `EvidenceLocker` |
| `/settings` | `Settings` (integration config) |
| `/reports` | `Reports` |

### Layout and filter context

`AppShell` (`src/components/layout/AppShell.tsx`) is the root layout route. It owns the global `dateRange` (`'1h' | '24h' | '7d'`) and `exchange` (`'ALL' | ExchangeCode`) filter state, passed down via React Router's `Outlet` context. Pages read these with `useShellFilters()` from `src/hooks/useShellFilters.ts` — never lift this state into individual pages.

Every page must wrap its content in `PageFrame` (`src/components/layout/PageFrame.tsx`), which renders the `Header` (with filter controls) and the `<main>` wrapper. `PageFrame` calls `useShellFilters()` internally.

### Data layer

`src/services/api.ts` is the API façade. Every data-fetching call goes through it. Currently all functions delegate to `src/services/mockData.ts`. The comment in `api.ts` marks where real REST + Keycloak-backed calls should be dropped in.

Pages fetch data in a `useEffect` with a `cancelled` flag (see `OverviewDashboard` for the canonical pattern): `Promise.all` the needed calls, guard with `if (!cancelled)` before setting state.

### UI components

`Card` (`src/components/ui/Card.tsx`) is the standard surface primitive. Two variants:
- `glass` (default) — backdrop-blur + semi-transparent `--le-card` background
- `solid` — opaque `--le-card-solid` background

Use `Card` for all dashboard panels; avoid ad-hoc `div` containers styled inline.

### Theme system

Three named themes — `pulse`, `aurora`, `midnight` — defined in `src/theme/themes.ts`. `ThemeProvider` sets `document.documentElement.dataset.theme` and persists to `localStorage`. Components consume the active theme via `useAppTheme()` (`src/hooks/useAppTheme.ts`).

CSS custom properties use the `--le-*` prefix and are defined per-theme in `src/index.css` (e.g. `--le-primary`, `--le-accent`, `--le-card`, `--le-border`, `--le-sidebar-bg`). Always reference these variables for structural colours; use `theme.ts` tokens only for chart/badge colours.

Static design tokens (brand, exchange-code colours, severity, status) live in `src/theme/theme.ts`.

### Integration settings

`src/lib/integrationStorage.ts` manages all external service config (Keycloak, multi-tenant JWT claim, Prometheus, Grafana, Elasticsearch, Vault, Ollama, Slack, SMTP). Settings persist to `localStorage` under `argustradeops-integrations-v1`. `DEFAULT_INTEGRATIONS` is the authoritative shape; `loadIntegrations()` deep-merges stored values over it.

### Path alias

`@/` resolves to `src/` in both Vite (`vite.config.ts`) and TypeScript (`tsconfig.app.json`). Always use `@/` imports, never relative paths across directory boundaries.

### Shared types

`src/types/index.ts` is the single source of truth for domain types (`Incident`, `LatencyPoint`, `QueuePoint`, `OverviewStats`, `ExchangeCode`). Add new domain types here, not inline in page files.

## Planned repo layout (not yet implemented)

```
├── docs/
├── frontend/          # React dashboard (current code)
├── backend/           # REST APIs, PostgreSQL
├── rca-engine/        # Python RCA worker
├── monitoring/        # Prometheus / Alertmanager / Grafana / ELK
├── k8s/               # On-prem Kubernetes manifests
└── scripts/           # install / deploy / backup
```
