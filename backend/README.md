# YourSecretSantaAPI — Independent E-Commerce Backend

Production-grade, independent REST API for the **YourSecretSanta** luxury Indian gifting platform, built with **NestJS**, **TypeScript (strict)**, **PostgreSQL**, **Prisma ORM**, **Redis + BullMQ**, **Cloudinary**, **Razorpay**, **Swagger/OpenAPI**, **Docker**, and **Jest**.

## 1. Architecture & Directory Structure

```text
src/
  common/        # Guards (JWT, RBAC), decorators, filters, interceptors, middleware
  config/        # Typed configuration loader
  database/      # Global PrismaService & lifecycle hooks
  health/        # Liveness (/health) and Readiness (/health/ready) probes
  integrations/  # Cloudinary image upload/deletion service
  modules/
    auth/        # Registration, Login, Refresh Token Rotation, Lockout, Google OAuth
    users/       # Profile management
    addresses/   # Saved shipping addresses
    products/    # CRUD, search, filtering, sorting, pagination, Cloudinary images
    categories/  # Hierarchical parent/child categories
    collections/ # Dynamic rule-based & curated collections
    inventory/   # Atomic stock reservation, release, commit, low-stock alerts
    cart/        # Guest & authenticated cart + post-login merge
    wishlist/    # Wishlist & move-to-cart
    coupons/     # Percentage/fixed, min order, per-user & usage limits
    checkout/    # Authoritative price calculation, stock reservation, idempotency
    orders/      # Customer order history, ownership checks, 11-state lifecycle
    payments/    # Razorpay server order, HMAC verification, raw-body webhook
    shipping/    # Pincode serviceability, shipping fee, Shiprocket-ready tracking
    reviews/     # Verified-purchase reviews & moderation
    notifications/ # BullMQ async queue + worker processor
    banners/     # Storefront banners
    newsletter/  # Subscriber management
    admin/       # Dashboard KPIs, inventory adjust, refunds, audit logs
    analytics/   # Sales & top products reports
    seo/         # Product/Category/Collection SEO, sitemap data, redirects
```

## 2. Standard API Response Format

Every endpoint under `/api/v1` returns:
```json
{
  "success": true,
  "message": "Request successful",
  "data": {},
  "meta": {}
}
```
Swagger OpenAPI docs are served at `http://localhost:4000/api/docs`.

## 3. Setup & Local Run

1. Copy `.env.example` to `.env` and set PostgreSQL, Redis, JWT, Razorpay, and Cloudinary secrets.
2. Start PostgreSQL & Redis via Docker:
   ```bash
   docker compose up -d postgres redis
   ```
3. Run Prisma migrations and seed the 13 products + RBAC roles:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   npm run db:seed
   ```
4. Start the API:
   ```bash
   npm run start:dev
   ```

## 4. Testing & Build

```bash
npm run build
npm test
```

## 5. Backup & Recovery

- **PostgreSQL**: Schedule daily `pg_dump -Fc` backups to encrypted object storage (S3/R2) and enable WAL archiving / PITR. Restore via `pg_restore -d yoursecretsanta_api backup.dump`.
- **Cloudinary**: Enable Cloudinary automated media backup / multi-region replication.
- **Redis**: Enable AOF persistence (`appendonly yes`) for BullMQ job durability.

## 6. Next.js Frontend Integration

- Configure `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1` (or production API domain).
- Add the Next.js domain to `CORS_ORIGINS` in `.env`.
- Send `Authorization: Bearer <accessToken>` for authenticated routes and `x-guest-id: <uuid>` for guest carts.
- On login, call `POST /api/v1/cart/merge` with both headers to merge guest items.
- For SSR SEO pages, fetch `/api/v1/seo/products/:slug`, `/api/v1/seo/categories/:slug`, and `/api/v1/seo/sitemap` from Next.js Server Components.
