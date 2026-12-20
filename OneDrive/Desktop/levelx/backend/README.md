# Tezly API

The Render-hosted Express API reads products from MongoDB Atlas. It never substitutes demo data when Atlas is unavailable.

## Local development

1. Copy the project-root `.env.example` to `.env.local`.
2. Set `MONGODB_URI` to the Atlas connection string and allow the local development machine in Atlas Network Access.
3. From the project root, run:

   ```powershell
   npm run dev:backend
   ```

The API listens on port 4000 by default.

## Endpoints

- `GET /health/live` — process liveness; does not require Atlas.
- `GET /health/ready` — returns `200` only when MongoDB responds to a ping; otherwise returns `503`.
- `GET /api/v1/products?q=&category=&limit=` — returns active products from the Atlas `products` collection. `limit` is clamped by validation to 1–50; search input is bounded and regex-escaped.

Product documents require `name`, `slug`, `categorySlug`, `description`, `isActive`, and at least one `variants` entry with `sku`, `packLabel`, `pricePaise`, and `isAvailable`. Optional `imageUrl` must be HTTPS. API prices are integer paise. No products are returned until real documents exist.

## Render configuration

The Render Blueprint is at `OneDrive/Desktop/levelx/render.yaml` within the connected repository. It defines a free web service with this backend directory as its root. Set `MONGODB_URI` and `ALLOWED_ORIGINS` in Render's environment settings. `MONGODB_DATABASE` defaults to `tezly`. Use a least-privilege Atlas database user and restrict Atlas network access appropriately.

## Build and tests

```powershell
npm --prefix backend ci
npm run build:backend
npm run test:backend
```
