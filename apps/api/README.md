# API Application (NestJS)

REST API for the ticketing platform built with **NestJS**.

## Development

```bash
# From repo root (builds shared packages first via turbo)
pnpm dev

# Or from apps/api
pnpm dev
```

## Build

```bash
pnpm build
pnpm start
```

## Architecture

- `src/main.ts` — Nest bootstrap
- `src/events/` — Events controller + service
- `src/bookings/` — Bookings controller + service (row-level locking)
- `src/analytics/` — Analytics controller + service
- `src/pricing/` — Pricing integration with `@repo/pricing`
- `src/cache/` — Redis caching for event endpoints
- `src/seed/` — Database seed endpoint
- `src/common/guards/` — Admin API key guard

## Required Environment Variables

```
DATABASE_URL=postgresql://ticketing:ticketing@localhost:5432/ticketing
PORT=3001
NODE_ENV=development
ADMIN_API_KEY=dev-admin-key
PRICING_WEIGHT_TIME=1
PRICING_WEIGHT_DEMAND=1
PRICING_WEIGHT_INVENTORY=1
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=30
```
