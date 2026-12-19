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

An interactive, data-driven web application for exploring the cost of living trends across Bengaluru, Karnataka. The project utilizes a React dashboard and Express API to analyze crowdsourced-style cost data alongside local datasets. It features neighborhood filters, a lifestyle calculator, restaurant search, and real-estate browsing to calculate lifestyle correlations and provide actionable insights for residents and students.

![Screenshot](assets/dashboard-preview.png)

Project URL: [https://mohammed0572.github.io/bengaluru-cost-explorer](https://mohammed0572.github.io/bengaluru-cost-explorer)

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4 + shadcn/ui components
- React Router
- Recharts
- Express API server
- Supabase client integration for contributed cost items

## Features

- Dashboard with cost summaries, category charts, and recent contributions
- Neighborhood filtering for cost data
- Restaurant explorer backed by the local Zomato dataset
- Real-estate explorer backed by the local house prices dataset
- Lifestyle calculator for estimating monthly expenses
- Analytics and area comparison pages

## Project Structure

```text
src/                  React app source
src/components/       Shared UI and dashboard components
src/pages/            Route-level pages
src/integrations/     Supabase client and generated types
server/               Express API endpoints
public/               Static public assets
docs/                 Architecture, deployment, and API documentation
supabase/             Supabase project files and migrations
```

See [docs/README.md](docs/README.md) for detailed architecture, deployment, and API documentation.

## System Architecture

![System Architecture](assets/Cost%20of%20Living%20in%20Bengaluru%20%E2%80%94%20System%20Architecture.png)

### Visualization Strategy

- **Recharts (React):** Used for dynamic, interactive visualizations on the frontend dashboard where users can filter by neighborhood and explore the data.

## Environment Variables

Copy `.env.example` to `.env` and fill in local values:

```bash
cp .env.example .env
```

Required variables:

```text
NODE_ENV=development
FRONTEND_URL=http://localhost:8080
VITE_API_URL=http://localhost:3001/api
PORT=3001
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## How to Run

### 1. Database Setup (Supabase)

Ensure your `.env` is configured, then push the committed database migrations to your Supabase instance to set up the schema:

```bash
supabase db push
```

### 2. Web Application (Node.js)

Install JavaScript dependencies for both the frontend and the Express backend:

```bash
pnpm install
```

Run the frontend and API server concurrently:

```bash
pnpm run dev
```

The Vite app runs on `http://localhost:8080` and proxies `/api/*` requests to the Express server running on `http://localhost:3001`.

## API Endpoints

The Express backend provides the following endpoints:

- `GET /api/restaurants`
  - **Description**: Returns a paginated list of restaurant data.
  - **Query Parameters**:
    - `area` (optional): Filter restaurants by location.
    - `limit` (optional): Number of items per page (default: 50).
    - `page` (optional): Page number (default: 1).

- `GET /api/real-estate`
  - **Description**: Returns a paginated list of real-estate properties.
  - **Query Parameters**:
    - `area` (optional): Filter properties by location.
    - `limit` (optional): Number of items per page (default: 50).
    - `page` (optional): Page number (default: 1).

## Data Sets and Sources

This is where we got the data sets and sources:

- [99acres Bengaluru Dataset](https://www.kaggle.com/datasets/rohan2662/99acres-bengaluru-dataset)
- [House Prices Bangalore 2025](https://www.kaggle.com/datasets/sydsxdiq/house-prices-bangalore2025?hl=en-US)
- [Zomato Bangalore Dataset](https://www.kaggle.com/datasets/absin7/zomato-bangalore-dataset?hl=en-US)
- [Cost of Living in Bangalore](https://www.numbeo.com/cost-of-living/in/Bangalore?hl=en-US)
- [OpenCity Data](https://data.opencity.in/?hl=en-US)

## Team Members

**College**: K.S. School of Engineering and Management

- **[Pranav](https://github.com/toxicbishop)** - 1KG23CB038 (Lead Developer / Data Analyst)
- **[Syed](https://github.com/Mohammed0572)** - 1KG23CB052 (Data Collection & Research)
- **[Rohith R.](https://github.com/Rohithgaloth)** - 1KG23CB044 (Documentation & Analysis)
- **[Supreeth](https://github.com/supr1795)** - 1KG23CB051 (Visualization & Reporting)

## Contribution

This was a collaborative academic project. If you wish to improve the data or add new parameters (e.g., Inflation rates), feel free to fork the repo and submit a Pull Request!

<div align="center">
  &copy; 2025 K.S. School of Engineering and Management Group Project
</div>
