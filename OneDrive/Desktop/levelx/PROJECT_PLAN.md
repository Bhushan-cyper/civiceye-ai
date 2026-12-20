# Tezly Project Plan

## Product goal

Build Tezly as an India-first, mobile-first neighbourhood grocery companion for quick ordering, meal planning, budget guidance, pantry tracking, and delivery updates. The customer-facing experience must remain useful without AI credentials, and AI suggestions must never place orders or modify a cart without customer approval.

## Repository baseline

- The supplied `levelx` directory was empty at inspection: no tracked source files, manifests, tests, or existing application behavior.
- The Git remote identifies `Bhushan-cyper/civiceye-ai`, but its Git root resolves to the user's home directory rather than `levelx`. New work will stay inside `levelx`; unrelated untracked files outside it are out of scope.
- REA is connected as `rea-agents` 7.2.0. Its session has no active target or retained evidence. It offers artifact, JavaScript, browser, native, Android, and managed-analysis workflows; native provider/target support is not established without a target. REA is not needed to design a new source repository, so no target analysis was run.
- No dependencies or credentials were present in the project directory at inspection.

## Delivery stages and exit criteria

1. **Foundation and product shell** — establish the Next.js app, design tokens, responsive navigation, and a polished customer home screen. Exit: production build and TypeScript check pass; primary navigation works at mobile and desktop widths.
2. **Backend and Atlas catalog** — build a Node/Express API for Render, MongoDB Atlas connection/configuration, validated product reads, database health checks, and collection/index definitions. Exit: API tests pass; live Atlas readiness succeeds after credentials are configured; no demo fallback is returned by API routes.
3. **Identity, location, and stores** — implement authentication and authorization in the API, address management, Atlas geospatial serviceability, and store selection. Exit: protected customer flows and store availability are enforced server-side.
4. **Discovery and cart** — add search, product variants, stock validation, server-authoritative totals, coupons, and budget preview. Exit: cart totals and stock are validated by tests against server data.
5. **Checkout and orders** — create checkout, Razorpay test-mode adapter, verified webhooks, order lifecycle, and tracking. Exit: payment confirmation is verified server-side and order state transitions are tested.
6. **AI services** — add the LangGraph orchestrator and scoped Shopping, Meal Planning, Budget, Pantry, Support, and Delivery tools. Exit: schema-validated outputs, authorization, rate limits, explicit approval gates, and no-key fallback are tested.
7. **Household features** — add meal plans, pantry/expiry tracking, substitutions, and group ordering. Exit: ownership, consent, and budget behavior have focused tests.
8. **Admin operations** — add role-protected catalog, stock, order, delivery, coupon, and analytics screens. Exit: non-admin requests are denied at the API/service boundary and Atlas operations are least-privilege.
9. **Quality and release** — test responsive/accessibility behavior and customer journeys; document deployment, migrations, secrets, and operational limits. Exit: CI checks pass and documented setup can be followed from a clean checkout.

## Deployment architecture

- **Frontend:** Next.js 15 on Vercel.
- **Backend:** separate Node/Express TypeScript service on Render.
- **Database:** MongoDB Atlas, accessed only by the backend with a server-side connection string.
- The selected Git remote's repository root is the home directory, so Tezly is published under `OneDrive/Desktop/levelx`. Set Vercel's project root to that path and configure Render to use `OneDrive/Desktop/levelx/render.yaml`.
- The previous Supabase/PostgreSQL plan is superseded. Replace PostGIS/pgvector usage with Atlas geospatial indexes and Atlas Vector Search only after confirming the selected Atlas tier supports the required features.
- The API base URL is public frontend configuration; MongoDB credentials remain Render-only secrets. The browser never connects directly to Atlas.

## Initial implementation slice

Stage 1's customer home shell is complete. Begin the new backend direction with a small API foundation: health/readiness endpoints and a database-backed product listing. Keep the existing preview catalog explicitly identified until the Vercel frontend is configured to consume the Render API and Atlas contains products. Do not present payment, inventory, AI, or delivery as production integrations.

## Work sequence

For each stage: inspect current files and patterns, implement one cohesive module, add focused tests for introduced behavior, run the narrowest applicable checks, then update `DEVELOPMENT_STATUS.md`. Do not begin dependent integrations until their prerequisites are verified. Deployment is blocked until Render/Vercel authorization and Atlas configuration are supplied securely; do not commit credentials.
