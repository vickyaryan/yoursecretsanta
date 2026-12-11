# YourSecretSanta — Luxury Gifting E-Commerce Platform

A production-ready, single-Node unified e-commerce platform combining a **Next.js 16 App Router** storefront & dashboards with an independent **NestJS 12 REST API** backed by **MongoDB Atlas** and **Prisma ORM**.

---

## Architecture (Single-Node Unified Deployment)

`server.mjs` runs **both** applications inside a single Node.js process on one port (`process.env.PORT || 3000`):

- `/api/v1/*` and `/api/docs` -> **NestJS Backend** (`backend/dist/unified.js`)
- `/`, `/collections/*`, `/products/*`, `/account/*`, `/admin/*` -> **Next.js Frontend** (`frontend/`)
- Same-origin API calls (`NEXT_PUBLIC_API_BASE_URL=/api/v1`) eliminate CORS and Mixed Content issues.
- Redis / BullMQ is **optional** (`REDIS_ENABLED=false` uses in-process fallback for shared Node.js hosting like Hostinger).

```text
yoursecretsanta-unified/
├── server.mjs               # Unified HTTP entrypoint (Next.js + NestJS)
├── package.json             # Root install, build, start, and DB scripts
├── .env.example             # Environment variables template
├── HOSTINGER_DEPLOY.md      # Hostinger Node.js deployment walkthrough
├── frontend/                # Next.js 16 App Router, Tailwind CSS, Framer Motion
│   ├── prisma/schema.prisma # MongoDB Prisma schema
│   ├── public/
│   │   ├── llms.txt         # GEO / AIO concise brand & catalog index
│   │   ├── llms-full.txt    # GEO / AIO complete catalog & Q&A reference
│   │   └── images/products/ # Optimized WebP product photography
│   └── src/app/             # Storefront, /account (12 routes), /admin (22 routes)
└── backend/                 # NestJS 12 modular monolith, Swagger, Argon2id, RBAC
    ├── prisma/schema.prisma # MongoDB Prisma schema (36 collections)
    ├── prisma/seed.ts       # Roles, permissions, admin, catalog, coupons seed
    └── src/
        ├── unified.ts       # ExpressAdapter bootstrap for single-port mode
        └── modules/         # Auth, Products, Cart, Checkout, Razorpay, Admin, SEO
```

---

## Key Features

- **Storefront:** Curated homepage, collection & price filters, search, quick view, wishlist, cart drawer, pincode checker, Razorpay + COD checkout.
- **Customer Dashboard (`/account`):** Orders, live order tracking timeline, addresses, wishlist, reviews, coupons, notifications, support tickets, session security.
- **Admin Dashboard (`/admin`):** Overview analytics, product/category/collection/inventory CRUD, order & refund management, coupons, banners, review moderation, staff RBAC (`SUPER_ADMIN`, `ADMIN`, `PRODUCT_MANAGER`, `ORDER_MANAGER`), audit logs.
- **Backend API (`/api/v1` & `/api/docs`):** JWT + refresh token rotation, Argon2id password hashing, Pino structured logging, Helmet, rate limiting, Razorpay signature & idempotent webhook verification, Swagger/OpenAPI docs.

---

## SEO, GEO, AEO & AIO Implementation

- **Technical & On-Page SEO:** Next.js Metadata API (`metadataBase`, canonical URLs, Open Graph, Twitter cards), dynamic `/sitemap.xml`, `/sitemap-products.xml`, `/sitemap-categories.xml`, `/robots.txt`, and server-rendered product content.
- **GEO (Generative Engine Optimization) & AIO (AI Optimization):**
  - [`/llms.txt`](/frontend/public/llms.txt) and [`/llms-full.txt`](/frontend/public/llms-full.txt) providing structured INR pricing, catalog facts, shipping rules, and citation-ready brand details.
  - Explicit AI crawler rules in `robots.ts` for `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, and `Applebot-Extended`.
  - `max-image-preview: large` and `max-snippet: -1` directives for Google AI Overviews.
- **AEO (Answer Engine Optimization):**
  - `FAQPage` JSON-LD on `/` and `/faq` for direct answer extraction.
  - `Organization` + `OnlineStore` (`areaServed: India`, `currenciesAccepted: INR`, `priceRange: ₹349 - ₹1299`), `WebSite` (`SearchAction`), `Product` + `Offer` + `AggregateRating`, and `BreadcrumbList` JSON-LD schemas.

---

## Quick Start (Local Development)

1. **Configure `.env`** (copy from `.env.example` and set your MongoDB Atlas `DATABASE_URL` and JWT secrets).
2. **Install dependencies & generate Prisma clients:**
   ```bash
   npm install
   ```
3. **Push schema & seed MongoDB Atlas:**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. **Build & start unified server:**
   ```bash
   npm run build
   npm start
   ```
5. Open:
   - Storefront: `http://localhost:3000`
   - Admin Dashboard: `http://localhost:3000/admin`
   - Swagger API Docs: `http://localhost:3000/api/docs`

---

## Default Admin Credentials (Seed)

- **Email:** `admin@yoursecretsanta.in`
- **Password:** `ChangeMeImmediately!2026` *(change immediately in production)*

---

## Hostinger Node.js Deployment

See [HOSTINGER_DEPLOY.md](./HOSTINGER_DEPLOY.md) for step-by-step instructions.
