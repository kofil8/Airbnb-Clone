# Airbnb Clone Monorepo

Production-oriented Airbnb-clone marketplace scaffold using Turborepo + pnpm.

## Stack
- `apps/web`: Next.js App Router + TypeScript + Tailwind + Auth.js (NextAuth)
- `apps/api`: NestJS REST + WebSocket
- `apps/worker`: BullMQ worker jobs
- `packages/shared`: shared Zod schemas + quote utility
- `packages/db`: Prisma schema + seed for Postgres/PostGIS

## Setup
1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Start infrastructure:
   ```bash
   docker compose up -d
   ```
3. Copy env files:
   - `cp apps/api/.env.example apps/api/.env`
   - `cp apps/web/.env.example apps/web/.env`
   - `cp apps/worker/.env.example apps/worker/.env`
4. Generate Prisma client and migrate:
   ```bash
   pnpm --filter @acme/db generate
   pnpm db:migrate
   pnpm db:seed
   ```
5. Run all apps:
   ```bash
   pnpm dev
   ```

## Commands
- `pnpm dev`
- `pnpm test`
- `pnpm db:migrate`
- `pnpm db:seed`

## Implemented MVP Features
- Email/password auth endpoints + Auth.js credentials + Google provider hook
- Listings CRUD + publish + signed upload URL/confirm endpoints
- Search endpoint with PostGIS distance filtering
- Calendar block and price override endpoints
- Quote + booking flow with transactional `booking_nights` insertion and 409 conflict semantics
- Stripe webhook verification with signature and idempotent event table
- Booking expiration cleanup worker using BullMQ repeat jobs
- Booking messaging REST + WebSocket gateway
- Reviews and admin moderation endpoints
- Web app routes for guest/host/admin flows and map fallback on missing token

## Notes
- Stripe Connect onboarding endpoint implemented at `POST /payments/connect/onboard`.
- Webhook endpoint uses raw body at `POST /payments/webhook`.
- This scaffold is ready to extend with stricter RBAC, full OAuth callback exchange, S3 SDK signed URLs, and richer UI.
