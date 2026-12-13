# FeedOne India (AnnSeva) — Social Worker Jankalyan Foundation Garhwa

> *"If you cannot feed 100 people, feed one."*  
> *यदि आप सौ लोगों को भोजन नहीं दे सकते तो सिर्फ एक को भोजन दीजिए।*

A full-stack, responsive food donation, surplus food rescue, volunteer coordination, and 100% transparent public audit platform built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **MongoDB / Mongoose** (with a built-in persistent local JSON fallback store so the entire app works out of the box even without external credentials).

---

## Features

### Public & Customer Experience
- **Home Showcase (`/`)**: Bilingual hero with live impact metrics, interactive **Live Meal Calculator** (`₹20 ≈ 1 meal`), 4-step journey guide, live Transparency preview, interactive India city impact map, and **Hunger Heroes** donor leaderboard.
- **Safe Donations & Digital Receipts (`/donate`)**: Quick meal pack presets (`₹100` to `₹2,500`), custom contribution (`min ₹10`), payment mode selection (`UPI`, `Card`, `NetBanking`), optional dedication note, anonymous option, and an instant printable/shareable digital receipt with WhatsApp sharing.
- **Find Verified Food (`/food-listings`)**: Search by city/area/dish, filter by `Veg` / `Non-Veg` and `Available Now`, open pickup locations in Google Maps, call donors directly, and confirm meal pickups via the **Request Pickup** modal.
- **Share Surplus Food (`/food-listings/donate`)**: Submit fresh surplus meal listings with Veg/Non-Veg toggle, optional browser GPS location attachment, pickup time window validation, and contact details.
- **Transparency Dashboard (`/transparency`)**: Live KPIs (`Total Donations`, `Total Spent`, `Available Balance`, `Total Meals Served`), `Avg Cost / Meal`, `Funds Deployed %`, category/search filters, distribution **Proof Photo Lightbox**, and **Recent Donations Ledger**.
- **Volunteer Onboarding (`/volunteers`)**: Live active volunteer count and city chapters with duplicate-phone protection and interest/availability selection.

### Secure Admin Panel (`/admin`)
- **Cookie-Signed Session Auth (`/api/admin/auth`)**: `HttpOnly` HMAC-SHA256 signed session cookie protecting all admin mutations and sensitive endpoints.
- **Responsive Dashboard**: Works across desktop, tablet, and mobile with a slide-out navigation drawer and scrollable tables.
- **5 Management Modules**:
  1. **Overview**: Live operational KPIs, storage mode indicator, and quick review shortcuts.
  2. **Financial Logs**: Create, edit, and delete distribution expense logs with photo upload (Cloudinary or local `.data/uploads/`).
  3. **Donors Management**: Search contributions, record offline/cash donations, export CSV, and remove invalid entries.
  4. **Food Listings Verification**: Filter `All` / `Pending` / `Verified`, verify or unverify listings, update pickup status (`Available` / `Accepted` / `Completed`), and delete entries.
  5. **Volunteers Directory**: Filter `Pending` / `Active` / `Paused`, approve or pause volunteers, and manage city rosters.

---

## Tech Stack

- **Framework**: Next.js `16.2.4` (App Router, Webpack production build)
- **Frontend**: React `19.2.4`, TypeScript `5`, CSS Modules, `lucide-react`, `axios`
- **Database**: MongoDB via Mongoose `9.4.1` (automatically falls back to persistent local JSON `.data/annseva-db.json` when `MONGODB_URI` is not configured)
- **Media Storage**: Cloudinary `2.9.0` (automatically falls back to local `.data/uploads/` served via `/api/upload` when Cloudinary env vars are not configured)

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables (optional for local demo)
Copy `.env.example` to `.env.local` and fill in your credentials if connecting to MongoDB Atlas / Cloudinary:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Optional | MongoDB connection string (`mongodb://` or `mongodb+srv://`). If omitted, uses local `.data/annseva-db.json`. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Optional | Cloudinary cloud name for proof image uploads. |
| `CLOUDINARY_API_KEY` | Optional | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Optional | Cloudinary API secret. |
| `ADMIN_EMAIL` | Optional | Super Admin login email (defaults to `anilarangi6@gmail.com`). |
| `ADMIN_PASSWORD` | Required (Prod) | Admin login passcode set via `.env` or Vercel environment variables. |
| `ADMIN_SECRET` | Recommended | Long random secret used to sign admin session cookies (falls back to a runtime random secret per server process if omitted). |

### 3. Run in development
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Lint, Build & Start Production Server
```bash
npm run lint
npm run build
npm run start
```

---

## Project Structure

```text
├── public/
│   └── images/              # Local distribution proof illustrations
├── src/
│   ├── app/
│   │   ├── admin/           # Protected responsive Admin Dashboard
│   │   ├── api/             # Route handlers (auth, donations, expenses, food, stats, upload, volunteers)
│   │   ├── donate/          # Donation page & receipt flow
│   │   ├── food-listings/   # Surplus food finder & submission form
│   │   ├── transparency/    # Public financial & photo proof audit dashboard
│   │   └── volunteers/      # Volunteer onboarding page
│   ├── components/          # Reusable UI (Navbar, Footer, Hero, Forms, Receipt, Map)
│   ├── lib/                 # DB connector, HMAC session auth, unified dataStore
│   ├── models/              # Mongoose schemas
│   └── types/               # Shared TypeScript interfaces
├── .env.example
└── package.json
```

---

## API Overview

- `GET /api/health` — Healthcheck returning storage mode (`mongodb` or `local`) and timestamp
- `GET /api/stats` — Aggregated donations, expenses, meals served, balance, city breakdown, and recent drives
- `GET / POST / DELETE /api/donations` — List donations & top donors, record contribution, delete entry (admin)
- `GET / POST / PATCH / DELETE /api/expenses` — List expenses, create/edit/delete expense logs (admin)
- `GET / POST / PATCH / DELETE /api/food` — List verified food, submit surplus food, claim pickup, verify/status/delete (admin)
- `GET / POST / PATCH / DELETE /api/volunteers` — Public summary or admin list, apply (duplicate phone protected), approve/pause/delete (admin)
- `GET / POST / DELETE /api/admin/auth` — Session check, login, logout
- `GET / POST /api/upload` — Serve uploaded proof images and upload new proof files (admin)

---

## Deploying to Vercel

This project is pre-configured for zero-friction **Vercel** deployment:
- **Framework Preset**: Next.js (auto-detected)
- **Build Command**: `npm run build` (`next build --webpack`)
- **Output Directory**: `.next` (default)
- **Serverless Storage**: Connect **MongoDB Atlas** (`MONGODB_URI`) and **Cloudinary** for permanent cloud persistence across Vercel serverless functions. If `MONGODB_URI` is omitted during initial preview, the app safely falls back to `/tmp/annseva-data` and in-memory state without filesystem errors, and image uploads fall back to inline data URLs.

### Recommended Vercel Environment Variables
Add these in **Vercel Project Settings → Environment Variables**:
- `MONGODB_URI` (MongoDB Atlas connection string — **recommended for production**)
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `ADMIN_SECRET`
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (optional for cloud proof uploads)

---

## Security Reminder

Before deploying publicly, always set strong custom values for `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SECRET`, and `MONGODB_URI` in your deployment environment variables.
