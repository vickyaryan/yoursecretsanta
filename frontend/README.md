# YourSecretSanta — Luxury Indian Gifting E-Commerce

A full-stack, SEO-optimized, conversion-focused luxury gifting e-commerce platform built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, PostgreSQL, Prisma ORM, Zod, and Razorpay.

## Architecture Overview

- **Framework**: Next.js 16 App Router (Server Components by default, Partial Prerendering / `cacheComponents`, Route Handlers)
- **Database**: PostgreSQL with Prisma ORM (`prisma/schema.prisma`)
- **Validation & Security**: Zod schemas (`src/lib/validators.ts`), HTTP-only `jose` JWT sessions, `bcryptjs` password hashing, sliding-window rate limiting, HMAC-SHA256 Razorpay signature verification, and strict HTTP security headers (`next.config.ts`).
- **Design System**: Editorial Indian luxury aesthetic (`#FAF7F2` cream, `#6B1D2F` burgundy, `#C8A25A` champagne gold, `Cormorant Garamond` + `Plus Jakarta Sans`).

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your PostgreSQL `DATABASE_URL`, `JWT_SECRET`, `NEXT_PUBLIC_SITE_URL`, and Razorpay credentials (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`).

3. **Run Prisma migrations & seed the 13 products**
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   npm run db:seed
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

## Production Build & Deployment

```bash
npm run build
npm run start
```

### Production Checklist
- Ensure `DATABASE_URL` points to a managed PostgreSQL instance with SSL enabled (`?sslmode=require`).
- Set a strong 32+ character `JWT_SECRET`.
- Configure live `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (never commit `.env`).
- Run `npx prisma migrate deploy` during CI/CD release before starting the Next.js server.
- Change the seeded admin password (`ADMIN_SEED_PASSWORD`) immediately after initial login.

## Backup & Recovery

- Schedule automated daily `pg_dump` snapshots (or managed cloud RDS/Neon point-in-time recovery) with at least 30 days retention.
- Back up `public/uploads/` (or mount a persistent S3/R2 bucket or shared volume) so admin-uploaded product images persist across container redeploys.
- Test restoration quarterly into a staging PostgreSQL instance using `pg_restore` and verify Prisma schema parity with `npx prisma migrate status`.
