# Tezly

Tezly is an India-first neighbourhood grocery companion for discovering everyday essentials, planning meals, keeping household spending in view, and ordering from nearby stores.

> **Current state:** the customer home is a preview experience. Its catalog/location/estimate/basket are local demo data/state. A MongoDB-backed API is being added for Render; no real inventory, account, checkout, payment, AI assistant, or delivery service is connected yet.

## Stack

- Next.js 15 App Router and React 19
- TypeScript
- Tailwind CSS 4
- Lucide icons
- Express 5 API on Node.js 22, hosted on Render
- MongoDB Atlas via the official Node.js driver
- Planned: shadcn/ui primitives, authentication, LangGraph/LangChain, Anthropic, Razorpay, and a maps provider

The initial app was scaffolded with `create-next-app` 15.5.31. Its manifest pins Next.js and `eslint-config-next` to 15.5.31 and React/React DOM to 19.1.0; Tailwind 4 is configured via its PostCSS plugin rather than the older Tailwind 3 configuration. Next.js 15.5.31 declares PostCSS 8.4.31, which falls within the current npm-audited advisory range, so the manifest overrides PostCSS to 8.5.35 while staying on the requested Next.js 15 line. The Next.js 15 ESLint config peer range ends at ESLint 9, so ESLint 9 is retained even though npm reports that release line as deprecated. Re-check peer/runtime compatibility and update the lockfile when adding provider integrations.

The backend is a separate deployable service in `backend/`. Its Atlas credentials are server-only. MongoDB replaces the previously planned Supabase/PostgreSQL database; geospatial and vector capabilities require Atlas indexes and compatible cluster features.

The selected Git remote has its repository root at the user's home directory; Tezly's files are in the `OneDrive/Desktop/levelx` subdirectory. When importing into Vercel, set the project root to `OneDrive/Desktop/levelx`. In Render, select the blueprint file at `OneDrive/Desktop/levelx/render.yaml`; it configures the API root as `OneDrive/Desktop/levelx/backend`.

## Run locally

Prerequisites: Node.js compatible with the selected Next.js 15 release and npm.

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Run the API from the project root:

```powershell
npm run dev:backend
```

The API listens on port 4000 by default. To test its live health route, open [http://localhost:4000/health/live](http://localhost:4000/health/live). The database readiness route returns unavailable until a valid Atlas connection is configured.

Quality checks:

```powershell
npm run lint
npm run typecheck
npm run build
npm audit
```

## Environment

Copy `.env.example` to `.env.local` to configure the local API. Add the Atlas connection URI only to `.env.local` and Render's secret environment settings. `NEXT_PUBLIC_API_URL` is reserved for the next frontend/API integration step; the current home page still uses its labeled preview catalog. Never commit `.env.local` or expose server secrets through `NEXT_PUBLIC_` variables.

## Project documents

- [Project plan](./PROJECT_PLAN.md)
- [Architecture](./ARCHITECTURE.md)
- [Database schema](./DATABASE_SCHEMA.md)
- [Development status and risks](./DEVELOPMENT_STATUS.md)
- [Render service blueprint](./render.yaml)
- [Backend service notes](./backend/README.md)

## Current limitations

- Product details, prices, savings, location, and delivery estimate are illustrative demo data.
- The basket exists only in page state and resets on reload.
- AI, authentication, persistence, inventory, checkout, payment, order tracking, admin, and delivery integrations are planned, not implemented.
