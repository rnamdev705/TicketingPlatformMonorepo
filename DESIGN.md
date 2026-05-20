# Design Document

## Pricing Algorithm

The dynamic pricing engine lives in `@repo/pricing` as pure, deterministic functions. Each event stores its rule thresholds in JSON (`pricingRules`), while global weights come from environment variables (`PRICING_WEIGHT_TIME`, `PRICING_WEIGHT_DEMAND`, `PRICING_WEIGHT_INVENTORY`).

Three rules contribute additive rate adjustments:

1. **Time-based** — As the event date approaches, a tiered threshold map selects an adjustment (0% at 30+ days, 20% within 7 days, 50% within 1 day).
2. **Demand-based** — If more than 10 bookings occurred in the last hour for that event, a 15% adjustment applies.
3. **Inventory-based** — When fewer than 20% of tickets remain, a 25% adjustment applies.

The formula is: `currentPrice = basePrice × (1 + Σ weighted adjustments)`, then clamped to floor and ceiling. This design keeps the logic testable without a database and allows the API to return a full price breakdown for the UI.

## Concurrency Control

Overselling is prevented with PostgreSQL row-level locking inside a Drizzle transaction. When a booking is created, the event row is selected `FOR UPDATE`, availability is checked, the booking is inserted, and `bookedTickets` is incremented atomically. Concurrent requests for the last ticket serialize on the lock; one succeeds and the other receives a 409 with a clear message. An automated Vitest test fires two parallel `createBooking` calls against an event with one ticket left to prove this behavior.

## Monorepo Architecture

Turborepo orchestrates `apps/web` (Next.js 15), `apps/api` (NestJS), and shared packages:

- `@repo/database` — Drizzle schema, client, and seed
- `@repo/pricing` — Pricing engine and unit tests
- `@repo/ui` — Shared UI primitives (starter)

The API and pricing package depend on the database package; the web app talks to the API over HTTP. This separation keeps pricing logic reusable and independently testable.

## Trade-offs

- **NestJS** — Modular controllers/services/guards for clear API structure and easier extension.
- **Polling over WebSockets** — 30-second polling on the event detail page is simpler and meets the requirement without extra infrastructure.
- **Price stored on event** — `currentPrice` is updated after each booking for quick reads, but list/detail endpoints recalculate dynamically for accuracy.
- **Email-only identity** — No auth system per requirements; bookings are keyed by email.

## Future Improvements

With more time: Redis caching for hot events, WebSocket price streams, migration-based schema versioning in CI, rate limiting on bookings, and a dedicated test database in Docker Compose for isolated integration runs.
