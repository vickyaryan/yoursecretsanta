# YourSecretSanta — Single-Node Hostinger Deployment Guide

This unified project runs **both** the Next.js Frontend (Storefront, `/account`, `/admin`) and the NestJS Backend (`/api/v1/*`, `/api/docs`) inside **one single Node.js process** on **one URL and one `PORT`**.

## Architecture
- `server.mjs` — Single Node.js HTTP entrypoint listening on `process.env.PORT || 3000`:
  - `/api/v1/*` and `/api/docs*` -> handled by **NestJS** (`backend/dist/unified.js`)
  - All other routes (`/`, `/admin`, `/account`, `/products/*`, `/_next/*`, `/images/*`) -> handled by **Next.js** (`frontend/`)
- Frontend uses `NEXT_PUBLIC_API_BASE_URL="/api/v1"` (same-origin, zero CORS or Mixed Content issues).
- Redis/BullMQ is **optional** (`REDIS_ENABLED=false` by default so it runs cleanly on Hostinger Node.js without needing a Redis server).

---

## Step 1: MongoDB Atlas Database
This project uses **MongoDB Atlas** (`provider = "mongodb"` in Prisma).
Make sure your MongoDB Atlas Network Access allows connections from Hostinger (`0.0.0.0/0` or your Hostinger server IP).

---

## Step 2: Hostinger hPanel Setup (Node.js Web App)
1. Go to **Hostinger hPanel -> Websites -> Add Website -> Node.js Web App** (Node.js 20+ or 22 LTS).
2. Connect your Git repository (push `yoursecretsanta-unified` to GitHub) OR upload the project folder (excluding `node_modules`, `.next`, `dist` — Hostinger builds them).
3. Set **Environment Variables** in Hostinger hPanel (see `.env.example`):
   - `NODE_ENV=production`
   - `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`
   - `NEXT_PUBLIC_API_BASE_URL=/api/v1`
   - `DATABASE_URL=mongodb+srv://<user>:<password>@cluster0.d2ysycr.mongodb.net/yoursecretsanta?retryWrites=true&w=majority&appName=Cluster0`
   - `REDIS_ENABLED=false`
   - `CORS_ORIGINS=https://yourdomain.com`
   - `JWT_SECRET=...` (strong random string)
   - `JWT_ACCESS_SECRET=...` (strong random string)
   - `JWT_REFRESH_SECRET=...` (strong random string)
   - `SEED_ADMIN_EMAIL=admin@yoursecretsanta.in`
   - `SEED_ADMIN_PASSWORD=ChangeMeImmediately!2026`
   - Optional: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `CLOUDINARY_*`, `SMTP_*`
4. Set **Build & Start Commands** in Hostinger:
   - **Install command:** `npm install` (automatically runs `install:all` + Prisma generate)
   - **Build command:** `npm run build`
   - **Start command:** `npm start` (runs `node server.mjs`)

---

## Step 3: Run Database Migration & Seed (One-Time)
Once deployed (or via Hostinger SSH/terminal):
```bash
npm run db:migrate
npm run db:seed
```

---

## Live Routes After Deploy (1 URL)
- Storefront: `https://yourdomain.com/`
- Admin Dashboard: `https://yourdomain.com/admin`
- Customer Dashboard: `https://yourdomain.com/account`
- Backend REST API: `https://yourdomain.com/api/v1/health`
- Swagger API Docs: `https://yourdomain.com/api/docs`
