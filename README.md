# Cost of Living in Bengaluru

![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![React Router](https://img.shields.io/badge/React_Router-CA4245?style=flat&logo=react-router&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?style=flat&logo=shadcnui&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-22B5BF?style=flat)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat&logo=leaflet&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=flat&logo=reactquery&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=flat&logo=zod&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-F69220?style=flat&logo=pnpm&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat&logo=supabase&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)
![Kaggle](https://img.shields.io/badge/Kaggle-20BEFF?style=flat&logo=kaggle&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat)

An interactive web application for exploring neighborhood-level cost of living across Bengaluru, Karnataka. Built with React, Leaflet, Recharts, and Supabase, it combines open rental index snapshots, restaurant and property datasets, BBMP ward boundaries, Namma Metro corridors, and anonymous crowdsourced prices.

![Screenshot](assets/dashboard-preview.png?v=20261219)

Project URL: [https://mohammed0572.github.io/bengaluru-cost-explorer](https://mohammed0572.github.io/bengaluru-cost-explorer)

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 + shadcn/ui components
- React Router + TanStack Query
- Recharts (trends and category breakdowns)
- Leaflet / React Leaflet (rent map, BBMP wards, Namma Metro, listing pins)
- Supabase PostgreSQL + Row Level Security (with offline fallback data)
- Express (`server/server.mjs`) for local proxy/fallback API and Docker serving

## Features

- **Dashboard (`/`):** Neighborhood selector, item/category search, separate 1BHK and 2BHK monthly rent summaries, configuration-separated category bars, recent prices with provenance badges (`source`, `observed_at`, `IQR p25–p75`, `sample_size`, thin-sample `n < 5` flags), and a crowdsourced submission form with neighborhood autocomplete.
- **Rent Map & Affordability Finder (`/explore`):** Filter neighborhoods by housing type (`1RK`–`4BHK`, `PG`), monthly budget slider, essentials inclusion, and thin-sample visibility. Includes lazy-loaded **BBMP 243-ward boundaries** and **Namma Metro corridors & stations** overlays, with nearest-station straight-line distance in popups and rankings.
- **Cost Trends (`/analytics`):** Historical price charts grouped by observation date (`observed_at`, falling back to `created_at` only for undated rows) with **Monthly / Daily** toggles and IQR + sample-size tooltips.
- **Area Battle (`/area-battle`):** URL-shareable (`?a=&b=`) head-to-head comparison splitting housing by configuration (`1RK`, `1BHK`, `2BHK`, `3BHK`, `4BHK`, `PG`), plus a sortable citywide leaderboard.
- **Lifestyle Calculator (`/lifestyle`):** Persona presets (`Student / PG`, `Fresher / 1BHK`, `Couple / 2BHK`, `Family / 3BHK`), optional monthly take-home income (rent-to-income % and estimated savings), local vs. fallback confidence notes, URL-synced state, clipboard summary, and CSV export.
- **Restaurants (`/restaurants`):** Paginated list and map views with neighborhood, cuisine, minimum rating, max cost for two, and sort controls.
- **Real Estate (`/real-estate`):** Paginated list and map views with BHK, property type, max price, and `₹/sq ft` sort controls, plus a client-side median/IQR quick price estimator.

## Project Structure

```text
src/                  React app source
src/components/       Shared UI, layout, map, and dashboard components
src/pages/            Route-level pages (/, /explore, /analytics, /area-battle, /lifestyle, /restaurants, /real-estate, /about)
src/lib/              Price stats, latest-snapshot deduplication, affordability, geo, area aliases, and market data helpers
src/integrations/     Supabase client and database types
scripts/              CSV -> idempotent SQL import pipeline (import-cost-items.mjs)
server/               Express fallback API and static server (server.mjs)
public/data/          Simplified static GeoJSON overlays (bbmp-wards.geojson, namma-metro.geojson)
supabase/             Schema, migrations, queries, seed, and import docs/template
tests/                Node unit tests for prices, affordability, importer, geo, and market data
docs/                 Architecture, deployment, and API documentation
```

See [docs/README.md](docs/README.md) for architecture, deployment, and API details, and [supabase/imports/README.md](supabase/imports/README.md) for dataset import instructions.

## System Architecture

![System Architecture](assets/Cost%20of%20Living%20in%20Bengaluru%20%E2%80%94%20System%20Architecture.png)

### Data & Statistical Design

- **Latest snapshots vs. history:** `Analytics` uses all dated rows ordered by `observed_at`, while current estimates (`Dashboard`, `Area Battle`, `Rent Map`, `Lifestyle Calculator`) deduplicate dated snapshots by `(area, category, item, unit, source)` so repeated imports do not skew current prices.
- **Median/IQR fidelity:** `median_price`, `p25_price`, and `p75_price` are stored separately from `avg_price`, `min_price`, and `max_price`. Housing configurations (`1RK`, `1BHK`, `2BHK`, `3BHK`, `4BHK`, `PG`) are never combined into a single average.
- **Crowdsourced RLS guard:** Public inserts into `cost_items` are restricted by Row Level Security to `source = 'crowdsourced'` without snapshot metadata (`observed_at`, `sample_size`, `median_price`, `p25_price`, `p75_price` must be `NULL`).

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Frontend Supabase variables (optional; the app falls back to sample/offline data if omitted):

```text
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Optional server variables for `server/server.mjs`:

```text
PORT=3001
FRONTEND_URL=http://localhost:8080
```

## How to Run

### 1. Database Setup (Supabase)

Push migrations in timestamp order (or apply them manually via the Supabase SQL Editor):

```bash
supabase db push
```

See [supabase/migrations/](supabase/migrations/) for the full ordered migration chain (base schema, listing coordinates, Kaggle imports, provenance/IQR/RLS hardening, RentWise snapshots, and seed deduplication).

### 2. Web Application

```bash
pnpm install
pnpm run dev
```

Vite runs on `http://localhost:8080` and proxies `/api/*` to `server/server.mjs` on `http://localhost:3001`.

### 3. Import Price Snapshots from CSV

Validate and convert a CSV (e.g., RentWise asking-rent exports or tariff tables) into an idempotent SQL migration:

```bash
# Validate the starter template
pnpm import:cost-items supabase/imports/cost_items_template.csv --dry-run

# Generate idempotent SQL
pnpm import:cost-items path/to/data.csv \
  --source "Source Name (License)" \
  --price-type asking \
  --out supabase/migrations/YYYYMMDDHHMMSS_import_source.sql
```

See [supabase/imports/README.md](supabase/imports/README.md) for accepted column aliases and flags.

### 4. Tests, Lint & Build

```bash
pnpm test
pnpm exec tsc -p tsconfig.app.json --noEmit
pnpm lint
pnpm build
```

## API Endpoints

When Supabase is not configured, `server/server.mjs` provides fallback endpoints:

- `GET /api/restaurants` — query params: `area`, `limit` (default `50`), `page` (default `1`)
- `GET /api/real-estate` — query params: `area`, `limit` (default `50`), `page` (default `1`)

## Data Sets and Attribution

- **Source: [RentWise Bangalore Rent Index](https://rentwise.devshipit.com)** (`CC BY 4.0`) — median, p25, and p75 asking rents with active listing counts and daily history snapshots (`rent-index.csv`, `rent-history.csv`).
- **[Zomato Bangalore Dataset](https://www.kaggle.com/datasets/absin7/zomato-bangalore-dataset) by absin7** (`CC0`) — deduplicated restaurant ratings, cuisines, and cost for two.
- **[99acres Bengaluru Dataset](https://www.kaggle.com/datasets/rohan2662/99acres-bengaluru-dataset) by rohan2662** (`GPL-2.0`) — residential property asking prices.
- **[House Prices Bangalore 2025](https://www.kaggle.com/datasets/sydsxdiq/house-prices-bangalore2025) by sydsxdiq** (`CC BY-SA 4.0`) — residential property listings.
- **[Data{Meet} BBMP Ward Boundaries](https://github.com/datameet/Municipal_Spatial_Data/tree/master/Bangalore)** (2022 delimitation, KSRSAC, `CC BY-SA 2.5 India`) — 243 simplified Bengaluru ward polygons.
- **[Namma Metro Lines & Stations](https://github.com/geohacker/namma-metro)** (`MIT License`) — BMRCL corridor and station coordinates (includes dashed planned/under-construction Pink and Blue corridors).
- **Community contributions** — anonymous crowdsourced everyday prices submitted via the dashboard form.

## Team Members

**College**: K.S. School of Engineering and Management

- **[Pranav](https://github.com/toxicbishop)** - 1KG23CB038 (Lead Developer / Data Analyst)
- **[Syed](https://github.com/Mohammed0572)** - 1KG23CB052 (Data Collection & Research)
- **[Rohith R.](https://github.com/Rohithgaloth)** - 1KG23CB044 (Documentation & Analysis)
- **[Supreeth](https://github.com/supr1795)** - 1KG23CB051 (Visualization & Reporting)

## Contribution

This is a collaborative academic project. To improve datasets, fix area mappings, or add features, fork the repo and open a Pull Request.

<div align="center">
  &copy; 2025 K.S. School of Engineering and Management Group Project
</div>
