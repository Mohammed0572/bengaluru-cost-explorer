# Deployment Guide

## Deployment Pipeline

```mermaid
flowchart LR
    Main["Push to main"] --> PagesWF["GitHub Actions (pages.yml)"]
    Main --> DockerWF["GitHub Actions (docker-publish.yml)"]
    Main --> NetlifyBuild["Netlify Build"]

    PagesWF -->|"VITE_BASE_PATH=/bengaluru-cost-explorer/"| GHPages["GitHub Pages"]
    DockerWF -->|"Multi-stage node:22-alpine"| GHCR["GHCR Container Image"]
    NetlifyBuild -->|"VITE_BASE_PATH=/"| NetlifySite["Netlify Hosting"]
```

## 1. GitHub Pages

Deployed via [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) on pushes to `main`.

- **GitHub Repository Settings:** Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**.
- **GitHub Actions Secrets (`Settings → Secrets and variables → Actions`):**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_KEY`)
- **Build Configuration:** The workflow sets `VITE_BASE_PATH=/bengaluru-cost-explorer/` and `VITE_SITE_ORIGIN=https://<owner>.github.io/bengaluru-cost-explorer`, builds `dist/`, and copies `dist/index.html` to `dist/404.html` with `.nojekyll` for SPA route fallback.

## 2. Netlify

- **Build command:** `pnpm run build` (uses default `VITE_BASE_PATH=/`)
- **Publish directory:** `dist`
- **Environment variables:**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_SITE_ORIGIN` (e.g., `https://costinbengaluru.netlify.app`)

## 3. Docker & GHCR

Built with [`Dockerfile`](../Dockerfile) (multi-stage `node:22-alpine` with `corepack enable`) and published by [`.github/workflows/docker-publish.yml`](../.github/workflows/docker-publish.yml).

- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are passed from GitHub Actions secrets as Docker build arguments (`--build-arg`).
- The runner stage installs production `server/` dependencies (`pnpm install --filter server --prod --frozen-lockfile`), serves static `dist/` assets and `/api/*` via `node server/server.mjs` on port `3001`.
