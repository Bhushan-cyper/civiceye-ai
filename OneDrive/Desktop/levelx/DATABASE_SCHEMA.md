# Tezly MongoDB Data Model

This design replaces the earlier Supabase/PostgreSQL proposal. MongoDB Atlas is the system of record, accessed only by the Render API. Use BSON `ObjectId` primary identifiers, UTC `Date` timestamps, MongoDB JSON Schema collection validators, and explicit unique/compound indexes. Store money as integer paise, never floating point.

## Collection conventions

- Mutable documents include `createdAt` and `updatedAt`.
- Embed small, bounded data that is read/updated with its parent (for example address/order snapshots); reference unbounded or independently managed entities (products, users, stores).
- Use `ownerId` on private user-owned documents. The API derives it from a verified identity and includes it in every read/update/delete filter.
- Store product/variant IDs, SKU, pack description, and integer price snapshots on order lines so order history survives catalog edits.
- Keep payment-provider payloads and secrets out of ordinary user-facing documents; persist only required provider references and verification state.

## Collections

| Area | Collections | Important fields and invariants |
|---|---|---|
| Identity | `users`, `addresses` | `users.authSubject` unique; role is constrained to known values; addresses contain `ownerId`, optional GeoJSON `Point`, and at most one default per owner (partial unique index). |
| Stores | `stores`, `deliveryZones` | Store has an active state and GeoJSON point; each zone has a GeoJSON `Polygon`/`MultiPolygon`, store reference, and service state. |
| Catalog | `categories`, `products` | Product has `slug`, `categorySlug`, `isActive`, bounded `variants`, SKU, pack label, integer `pricePaise`, and availability metadata. Category/product slugs and variant SKUs are unique where applicable. |
| Inventory | `inventory` | Unique `(storeId, variantSku)`; nonnegative `onHand` and `reserved`; updates are atomic and available stock is derived/guarded server-side. |
| Shopping | `carts`, `coupons` | Unique active cart per `(ownerId, storeId)`; cart items reference SKU and quantity but do not set trusted price; coupon code is unique and validity/use limits are enforced by the service. |
| Commerce | `orders`, `payments`, `refunds` | Order has `ownerId`, immutable item/price/address snapshots, and server-controlled state; provider references are unique/idempotent; refund eligibility follows deterministic rules. |
| Feedback/support | `reviews`, `supportTickets`, `notifications` | User-owned records reference order/product; only verified purchases may review; ticket/refund transitions are server-governed. |
| Household | `pantryItems`, `mealPlans` | Both include `ownerId`; pantry quantity/unit and expiry are validated; meal-plan document shape is validated by an application schema. |
| Delivery | `deliveryEvents` | Append-only order event history with status/time and optional GeoJSON point; current status is derived or updated transactionally. |
| Group ordering | `groupOrders`, `groupOrderMembers` | Group has host, store, join/cutoff windows, and state; members own separate orders and payments; unique `(groupOrderId, ownerId)` membership. |
| AI operations | `aiInteractions` | Store minimal redacted metrics/intent/status; avoid retaining sensitive conversation text unless an explicit retention/consent policy is implemented. |

## Indexes

- Unique: `users.authSubject`, normalized category/product slug, variant SKU, normalized coupon code, payment provider reference, and `(groupOrderId, ownerId)`.
- Query indexes: `(ownerId, status, createdAt)` on orders; `(ownerId, updatedAt)` on carts; `(storeId, variantSku)` on inventory; `(categorySlug, isActive, sortOrder)` on products; `(orderId, createdAt)` on delivery events.
- Geospatial: `2dsphere` indexes on `stores.location`, `deliveryZones.geometry`, and optional `addresses.location`. Validate GeoJSON coordinates/order and distance units in code.
- Text search: use a bounded, indexed strategy for catalog search; prefer Atlas Search where configured instead of unbounded user-supplied regex scans.
- Vector search: Atlas Vector Search is optional and depends on Atlas tier/region/index configuration. Select embedding dimension/model before creating its index.

## Validation and authorization

- Configure MongoDB collection validators for required fields, BSON types, enums, and nonnegative paise/quantity values. Add unique and partial indexes for invariants that JSON Schema cannot enforce.
- MongoDB has no RLS equivalent. The API is the security boundary: verify authentication, derive `ownerId` from a signed identity, and include it in every private query/update filter.
- Public/anonymous reads may see only active products/categories and explicitly public store/serviceability fields.
- Customers cannot set prices, payment state, refund outcomes, admin roles, order lifecycle state, or delivery assignment. Expose only narrow server-side domain operations.
- Use a least-privilege Atlas database user and network access list. Never put the Atlas URI in Vercel client variables or source control.

## Transactional invariants

1. Checkout recalculates trusted prices/fees/discounts and atomically reserves sufficient stock before creating the order and item snapshots.
2. A verified, idempotent payment event updates payment/order state once; browser redirects are not proof of payment.
3. Cancellation, refund eligibility, stock release, and delivery transitions follow deterministic state machines.
4. Group participants retain separate orders and payments; group savings are calculated by server rules.

Multi-document transactions and Atlas Search/Vector Search depend on Atlas deployment capabilities and indexes. Confirm selected cluster tier/region support and test transaction failure/retry behavior before enabling checkout.

## Deployment and seed policy

Configure `MONGODB_URI` and `MONGODB_DATABASE` only in the backend environment. Keep database initialization/index creation repeatable and safe to rerun. Seed only clearly fictional catalog/store demo records when requested; never seed credentials or real customer data.
