# Event Ticketing Platform

Full-stack dynamic pricing ticketing platform (Turborepo monorepo). Ticket prices adjust automatically based on time until event, booking velocity, and remaining inventory.

See [DESIGN.md](./DESIGN.md) for architecture and implementation notes.

## Tech Stack (Implementation)

| Layer | Technology |
|-------|-------------|
| Frontend | Next.js 15 (App Router), React 19, Tailwind CSS |
| Backend | **NestJS** (REST API) |
| Database | PostgreSQL, Drizzle ORM |
| Cache (bonus) | Redis |
| Monorepo | Turborepo, pnpm |

## Prerequisites

- **Node.js** 18+ (20+ recommended)
- **pnpm** 9 (`corepack enable` if needed)
- **PostgreSQL** 16+ (local install or Docker)

## Installation (5 commands)

```bash
# 1. Install dependencies (from repo root — do NOT use npm in apps/web)
pnpm install

# 2. Start infrastructure (Docker option: PostgreSQL + Redis)
docker compose up -d

# 3. Configure environment
cp packages/database/.env.example packages/database/.env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# 4. Push schema & seed data
pnpm db:push
pnpm db:seed

# 5. Run the app
pnpm dev
```

## Run the Application

```bash
pnpm dev
```

- **Web:** http://localhost:3000
- **API (NestJS):** http://localhost:3001

Build shared packages first if needed (required for Nest API):

```bash
pnpm --filter @repo/database build && pnpm --filter @repo/pricing build
```

## Run Tests

```bash
# All tests (pricing unit tests + API integration + concurrency)
pnpm test

# Pricing tests with coverage report (requires ≥70% on pricing logic)
pnpm --filter @repo/pricing test
```

## Environment Variables

| Variable       | Location | Description |
|----------|----------|-------------|
| `DATABASE_URL` | `packages/database/.env`, `apps/api/.env` | PostgreSQL connection string |
| `PORT` | `apps/api/.env` | API port (default `3001`) |
| `ADMIN_API_KEY`        | `apps/api/.env` | Header `x-api-key` for `POST /events` |
| `PRICING_WEIGHT_TIME`    | `apps/api/.env` | Weight for time-based rule (default `1`) |
| `PRICING_WEIGHT_DEMAND`  | `apps/api/.env` | Weight for demand-based rule (default `1`) |
| `PRICING_WEIGHT_INVENTORY` | `apps/api/.env` | Weight for inventory-based rule (default `1`) |
| `REDIS_URL`              | `apps/api/.env` | Redis connection string for caching (default `redis://localhost:6379`) |
| `CACHE_TTL_SECONDS`      | `apps/api/.env` | Events cache TTL in seconds (default `30`) |
| `NEXT_PUBLIC_API_URL`    | `apps/web/.env.local` | API base URL (default `http://localhost:3001`) |

### Local PostgreSQL (without Docker)

```bash
sudo -u postgres createuser ticketing -P   # password: ticketing
sudo -u postgres createdb ticketing -O ticketing
```

Use: `postgresql://ticketing:ticketing@localhost:5432/ticketing`

### Useful API commands

```bash
# Seed via API
curl -X POST http://localhost:3001/seed

# Create event (admin)
curl -X POST http://localhost:3001/events \
  -H "Content-Type: application/json" \
  -H "x-api-key: dev-admin-key" \
  -d '{"name":"New Event","date":"2026-12-01T19:00:00Z","venue":"Hall","description":"Test","totalTickets":100,"basePrice":50,"floorPrice":40,"ceilingPrice":120}'
```

---

# Assignment Requirements

> **Note:** This project is implemented with **NestJS** for the backend (the assignment allows NestJS or Express).

- Duration: 7 days from receipt
- Stack: Next.js 15, NestJS/ExpressJS, Turborepo, Drizzle ORM, PostgreSQL

**NOTE:** Complete the assignment in your local and send it to us as a zip file

## What You're Building

A full-stack event ticketing platform with dynamic pricing. Ticket prices automatically adjust based on time until event, booking velocity, and remaining inventory.

## Technical Stack

**Required:**

- Monorepo: Turborepo (already configured)
- Frontend: Next.js 15 with App Router (starter provided)
- Backend: NestJS or Express (your choice)
- Database: PostgreSQL with Drizzle ORM
- Language: TypeScript strict mode

**Optional (bonus points):**

- Redis for caching
- Docker Compose for easy local setup

## Core Requirements

**1. Database Schema**

Design and implement schema for events and bookings.

**Event must include:**

- Basic info: name, date, venue, description
- Capacity: total tickets, booked tickets
- Pricing: base price, current price, floor, ceiling
- Pricing rules configuration (stored as JSON)

**Booking must include:**

- Reference to event
- User email
- Quantity
- Price paid (snapshot at booking time)
- Booking timestamp

The database package is set up with Drizzle. You need to:

- Create `src/schema.ts` with your table definitions
- Create `src/index.ts` to export the database client
- Create `src/seed.ts` to populate sample data

**2. Dynamic Pricing Engine**

This is the core challenge. Implement logic that calculates ticket price based on three rules:

**Time-Based Rule**

Price increases as event date approaches.

Example: Base price for events 30+ days out, +20% for events within 7 days, +50% for events tomorrow.

**Demand-Based Rule**

Price increases when booking velocity is high.

Example: If more than 10 bookings happened in the last hour, increase price by 15%.

**Inventory-Based Rule**

Price increases as tickets sell out.

Example: When less than 20% of tickets remain, increase price by 25%.

**Implementation requirements:**

- Each rule has a configurable weight (via environment variables)
- Rules combine to produce final price
- Price must respect floor (minimum) and ceiling (maximum)
- Price calculation must be deterministic and testable
- Formula: currentPrice = basePrice × (1 + sum of weighted adjustments)

**3. API Endpoints**

Build a REST API with these endpoints:

**Events**

- `GET /events` - List all events with current price and availability
- `GET /events/:id` - Get single event details with price breakdown
- `POST /events` - Create new event (simple auth is fine)

**Bookings**

- `POST /bookings` - Book tickets (body: eventId, userEmail, quantity)
- `GET /bookings?eventId=:id` - List bookings for an event

**Analytics**

- `GET /analytics/events/:id` - Get metrics for an event (total sold, revenue, average price, remaining)
- `GET /analytics/summary` - System-wide metrics

**Development**

- `POST /seed` - Seed database with sample events

**4. Concurrency Control**

**Critical requirement:** Prevent overselling when multiple users book simultaneously.
When only 1 ticket remains and 2 users try to book at the same time:

- Only 1 booking should succeed
- The other should receive a clear error
- No tickets should be oversold

You must:

- Implement proper transaction handling with row-level locking
- Write an automated test that proves this works

Example test structure:

```ts
typescriptdescribe("Concurrent Bookings", () => {
  it("prevents overbooking of last ticket", async () => {
    // Setup: Create event with 1 ticket remaining
    // Execute: Make 2 simultaneous booking requests
    // Assert: Exactly 1 succeeds, 1 fails with proper error
  });
});
```

**5. Frontend Pages**

Build these pages using Next.js App Router:

**Event List (`/events`)**

- Display all upcoming events
- Show name, date, venue, current price, tickets remaining
- Click event to view details

**Event Detail (`/events/[id]`)**

- Full event information
- Price breakdown showing base price and adjustments from each rule
- Booking form with quantity selector
- Real-time price updates (polling every 30 seconds is fine)

**Booking Confirmation (`/bookings/success`)**

- Show booking details after successful purchase
- Display price paid vs current price

**User Bookings (`/my-bookings`)**

- List user's bookings
- Show event name, tickets, price paid
- Compare price paid to current price

**Technical requirements:**

- Use Server Components where appropriate
- Handle form submission with Server Actions
- Show loading states and error messages
- Responsive design

**Testing Requirements**

**You must include:**

1. Unit tests for pricing calculation logic
   - Test each rule independently
   - Test combined rules
   - Test floor/ceiling constraints

2. Integration tests for booking flow

- Complete flow from price calculation to booking confirmation

3. Concurrency test (mandatory)

- Automated test proving your solution prevents overbooking

Minimum 70% coverage for pricing logic.

**Deliverables**

**1. GitHub Repository**

Include:

- All source code
- README.md with setup instructions
- DESIGN.md explaining your approach
- .env.example files
- Working seed script

**2. README.md**

Must contain:

- Prerequisites (Node version, database, etc)
- Installation steps (should work in under 5 commands)
- How to run the application
- How to run tests
- Environment variables documentation

**3. DESIGN.md**

Write 300-500 words explaining:

- Your pricing algorithm implementation and design choices
- How you solved the concurrency problem
- Monorepo architecture decisions
- Trade-offs you made
- What you would improve with more time

**4. Working Application**

We should be able to:

- Clone your repo
- Run setup commands
- Seed the database
- Access the working application
- Run your tests and see them pass

## What's NOT Required

To keep the scope reasonable for 7 days, you do **not** need to implement:

**Payment Processing**

- No Stripe/PayPal integration needed
- No actual payment gateway
- When a booking is created, just record the price - assume payment happened

**Authentication System**

- No user registration/login required
- For the booking flow, just ask for email address
- Simple admin authentication (hardcoded API key is fine) for creating events

**Email Notifications**

- No need to send booking confirmations
- No email service integration

**Advanced Features**

- No refunds or cancellation flow
- No QR codes or ticket PDFs
- No seat selection or ticket tiers

Focus on the core challenges: dynamic pricing algorithm and concurrency control. Everything else should be kept minimal.
