# API & Data Layer

## Request & Fallback Sequence

```mermaid
sequenceDiagram
    participant UI as React Page
    participant Data as market-data.ts
    participant SB as Supabase PostgREST
    participant API as Express (/api/*)
    participant FB as Local Fallback Array

    UI->>Data: fetchRestaurants / fetchProperties
    alt isSupabaseConfigured
        Data->>SB: Query table with pagination & area filter
        SB-->>Data: Rows (or error)
    end
    opt Supabase unconfigured or failed
        Data->>API: GET /api/restaurants or /api/real-estate
        API-->>Data: JSON array (or error)
    end
    opt API unavailable
        Data->>FB: Filter & slice fallback items
        FB-->>Data: Sample listings
    end
    Data-->>UI: Listing[]
```

## Express API (`server/server.mjs`)

Runs on `PORT` (default `3001`) with `express-rate-limit` (`200` requests / `15` minutes per IP) and CORS (`FRONTEND_URL`, default `http://localhost:8080`).

### `GET /api/restaurants`

Returns paginated fallback restaurant listings.

- `area` (optional): Case-insensitive substring filter on `location`.
- `limit` (optional, default `50`): Page size.
- `page` (optional, default `1`): 1-based page number.

### `GET /api/real-estate`

Returns paginated fallback property listings.

- `area` (optional): Case-insensitive substring filter on `location`.
- `limit` (optional, default `50`): Page size.
- `page` (optional, default `1`): 1-based page number.

### Static Frontend Fallback

Non-`/api` requests serve built files from `dist/`, resolving per-route `dist/<route>/index.html` or falling back to `dist/index.html`.

## Frontend Data Helpers

- **`src/lib/market-data.ts`:** `fetchRestaurants`, `fetchAllRestaurants`, `fetchProperties`, `fetchAllProperties`.
- **`src/lib/mock-data.ts`:** `fetchCostData`, `generateMockData`.
