# System Architecture

![Dashboard Preview](../assets/dashboard-preview.png?v=20261219)

## Architecture Diagram

```mermaid
flowchart TD
    User["User Browser"] --> SPA["React 19 + Vite 8 SPA (src/)"]
    SPA -->|"1. Primary (VITE_SUPABASE_* set)"| SB["Supabase PostgreSQL & Edge Functions"]
    SPA -->|"2. Fallback (/api/*)"| Express["Express 5 Server (server/server.mjs)"]
    SPA -->|"3. Offline Fallback"| Local["Bundled Sample Data (src/lib/)"]
    SB --> Tables["Tables: cost_items, restaurants, real_estate, user_contributions"]
    Express --> Static["Static dist/ & SPA Routes"]
```

### Reference Architecture Diagram

![System Architecture](../assets/Cost%20of%20Living%20in%20Bengaluru%20%E2%80%94%20System%20Architecture.png)

## Components

- **Frontend (`src/`):** React 19 + TypeScript single-page application bundled by Vite 8 with Tailwind CSS v4 (`@tailwindcss/vite`), React Router (`BrowserRouter` with `import.meta.env.BASE_URL`), Recharts, and Leaflet (`react-leaflet`).
- **Backend (`server/server.mjs`):** Express 5 server providing `/api/restaurants` and `/api/real-estate` fallback endpoints, rate limiting (`200` requests per `15` minutes per IP), CORS, and static `dist/` hosting in production/Docker.
- **Database (`supabase/`):** Supabase PostgreSQL tables (`cost_items`, `restaurants`, `real_estate`, `user_contributions`) and Edge Functions (`supabase/functions/cost-of-living`).

## Data Resolution Order

1. **Supabase (`src/integrations/supabase/client.ts`):** Used first whenever `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_KEY`) are configured at build time.
2. **Express API (`server/server.mjs`):** Used when Supabase is unavailable or unconfigured (`VITE_API_URL` / `/api/*` proxy in `vite.config.ts`).
3. **Offline Fallback (`src/lib/market-data.ts`, `src/lib/mock-data.ts`):** Built-in sample datasets ensure all pages remain usable offline.
