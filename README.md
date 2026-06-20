# Polaris Web

React + TypeScript front end for the Polaris personal investment research agent.

## Quickstart

```bash
pnpm install
pnpm dev
```

The app expects the Polaris API to be available at:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

Open http://localhost:5173. The root route redirects to `/600519/overview`.

## Checks

```bash
pnpm lint
pnpm build
```

All analysis output in Polaris is for reference only and does not constitute investment advice.
