# Tezly Technical Architecture

## Deployment topology

- **Frontend:** Next.js 15 App Router on Vercel, using TypeScript, Tailwind CSS, shadcn/ui primitives, and Lucide icons.
- **Backend:** separate Node.js 22 / Express 5 TypeScript API on Render. The planned browser integration will call it over HTTPS using `NEXT_PUBLIC_API_URL`; the current preview page still uses labeled local demo catalog data.
- **Database:** MongoDB Atlas. Only the Render service receives `MONGODB_URI`; the browser never connects directly to Atlas.
- **Integrations:** Razorpay, a maps/geocoding provider, LangGraph/LangChain, and Anthropic remain server-side adapters to be added in later stages.

The original Supabase/PostgreSQL direction is superseded by the user's selection of MongoDB Atlas. PostGIS and pgvector concepts must be replaced with Atlas geospatial indexes and, if the selected cluster tier supports them, Atlas Search/Vector Search.

## Request and trust flow

1. Once wired, the browser calls a versioned Render API endpoint; CORS allows only configured Vercel/local origins.
2. The API validates request input with Zod, verifies the user's signed access token (authentication is a later module), and delegates to a domain service.
3. The domain service applies ownership/role, store serviceability, stock, and state checks before reading or writing MongoDB.
4. Prices, fees, discounts, inventory, and payment state are computed from trusted server/database values. Never accept model- or browser-supplied prices as authoritative.
5. Responses expose only required public fields. Error responses are stable and never include database URIs, stack traces, or provider secrets.

## Backend modules

- **API boundary:** versioned Express routes, Zod request/response validation, explicit CORS, security headers, JSON body limits, and rate limits.
- **Data access:** shared MongoDB client, collection validators, indexes, and repositories. Use the official MongoDB Node.js driver rather than client-side database access.
- **Identity and addresses:** provider identity linked to a user document; address reads/writes must include the authenticated owner ID.
- **Stores and availability:** GeoJSON plus a `2dsphere` index selects eligible stores and zones; inventory remains store-scoped.
- **Catalog and search:** product and variant documents; indexed category/name search first. Atlas Search and Vector Search are optional, tier/index-dependent enhancements.
- **Cart and pricing:** cart intent is user-owned; a pricing service recomputes trusted prices, fees, and stock at checkout.
- **Orders and payments:** immutable order-item snapshots, verified payment webhooks, idempotency, and server-owned state transitions.
- **AI orchestration:** bounded tools; product IDs are revalidated against live catalog/store inventory; proposed cart changes require user approval.
- **Household and operations:** pantry, meal plans, support, delivery tracking, group ordering, and admin actions each use explicit API authorization.

## AI controls

- Require authentication and rate limits for user-scoped AI operations.
- Give each graph node only the tools and data it needs; never provide payment/refund mutation tools to a model.
- Validate all structured output and product/variant IDs against the current catalog and store inventory.
- AI can propose quantities, alternatives, plans, and savings; it cannot change the cart or purchase without a separate customer-confirmed action.
- Enforce budgets and refund decisions in deterministic domain rules, not model reasoning.
- If `ANTHROPIC_API_KEY` is absent or the provider fails, core browsing/cart paths continue and AI entry points return a clear unavailable/fallback state.

## Authorization and security

- MongoDB does not provide PostgreSQL-style RLS. Every user-owned query must include an owner ID derived from a verified server-side identity, never from an untrusted request body.
- Validate role claims server-side. Admin authorization is enforced in API middleware/services, not only by hiding the admin UI.
- Give the Render runtime a least-privilege Atlas database user; keep the Atlas connection URI, payment keys, Anthropic key, and webhook secrets in Render's secret environment configuration.
- Vercel receives only public configuration such as `NEXT_PUBLIC_API_URL`; never expose MongoDB credentials with a `NEXT_PUBLIC_` prefix.
- Webhook handlers verify provider signatures and idempotency before changing payment/order state.
- Apply input validation, request-size limits, rate limits, secure cookie/token defaults, and privacy-conscious logs.

## Environments and compatibility

- `.env.example` contains variable names and empty secret values. Local backend development reads `.env.local`; Render secrets are configured in the Render dashboard.
- Keep provider integrations behind interfaces so missing credentials yield explicit unavailable responses, not fabricated data.
- Pin compatible versions in frontend/backend manifests and lockfiles. The frontend remains on Next.js 15; the API targets Node.js 22 and Express 5.
- Vercel receives `NEXT_PUBLIC_API_URL`. Render receives `MONGODB_URI`, `MONGODB_DATABASE`, and an explicit `ALLOWED_ORIGINS` list.
- Deploy in order: configure Atlas and network access, deploy the Render API and verify `/health/ready`, then configure Vercel's API URL and add the Vercel origin to Render CORS.

## Operational concerns

Use structured server logs with request/order correlation IDs and redact tokens, addresses, and payment details. Track latency and failures for catalog reads, checkout, payment webhooks, AI provider calls, and delivery updates. Restrict Atlas network access to Render's outbound IP ranges where the plan provides stable egress; do not widen access casually. Delivery-time calculations remain estimates until operational route/store data is integrated.
