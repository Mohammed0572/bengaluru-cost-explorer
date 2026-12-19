# Contributing to Cost of Living in Bengaluru

Thank you for your interest in contributing to **Cost of Living in Bengaluru**! Whether you are fixing a bug, improving cost datasets, adding neighborhood features, or updating documentation, contributions are welcome.

Please also read and follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting Started

### Prerequisites

- **Node.js** 22+
- **pnpm** (`corepack enable` will activate the workspace-pinned `pnpm` version from `package.json`)

### Local Setup

1. Fork the repository (or clone it directly if you have access):

   ```bash
   git clone https://github.com/Mohammed0572/bengaluru-cost-explorer.git
   cd bengaluru-cost-explorer
   ```

2. Install workspace dependencies (root frontend + `server/`):

   ```bash
   pnpm install
   ```

3. Configure environment variables:

   ```bash
   cp .env.example .env
   ```

   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` if testing against a Supabase project. Without Supabase credentials, the app runs in offline fallback mode using sample data.

4. Start the local dev servers (Express API on `http://localhost:3001` and Vite on `http://localhost:8080`):

   ```bash
   pnpm run dev
   ```

## Making Changes

1. Create a feature or fix branch from `main`:

   ```bash
   git checkout -b feat/your-change
   ```

2. Keep changes focused and follow the existing TypeScript, React, and Tailwind CSS patterns in `src/` and `server/`.
3. Preserve existing data attribution and dataset licenses when adding or modifying neighborhood, restaurant, or real-estate data.

## Verification Before Opening a Pull Request

Run the project checks locally before committing and pushing:

```bash
pnpm test
pnpm lint
pnpm build
```

- `pnpm test` runs `node --test tests/*.test.mjs`.
- `pnpm lint` runs `eslint .` (ensure 0 errors).
- `pnpm build` runs `vite build` to verify the production bundle compiles cleanly.

## Pull Request Process

1. Push your branch to your fork and open a Pull Request against `main`.
2. Describe **what** changed, **why**, and any manual steps or environment variables required.
3. Ensure all GitHub Actions checks (CodeQL, Docker build, Pages build) pass.

## Reporting Issues & Security Vulnerabilities

- **Bugs & feature requests:** Open a GitHub Issue with reproduction steps, expected behavior, and screenshots if relevant.
- **Security vulnerabilities:** Do **not** open a public issue. Follow the process in [SECURITY.md](SECURITY.md).
