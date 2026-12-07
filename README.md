# Billora website (MERN stack)

Full-stack MERN marketing, licensing, and checkout website for **Billora** — GST billing software for Indian shops, wholesalers and small businesses.

## Run locally

Requirements: [Node.js](https://nodejs.org) 18.18 or newer (20 LTS or 22 LTS recommended) and MongoDB (or use the built-in dev MongoDB fallback).

From `billora_web_demo/`:

```bash
npm run install:all
npm run dev
```

- Frontend (Vite + React): `http://localhost:5173` (proxies `/api/*` to `http://localhost:5000`)
- Backend (Express + Mongoose): `http://localhost:5000`

Individual commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts both Express API (`server/`) and Vite client (`client/`) |
| `npm run build` | Type-checks and builds `client/dist/` |
| `npm run typecheck` | Runs TypeScript check in `client/` |
| `npm test` | Runs backend API & MongoDB integration tests in `server/` |
| `npm start` | Starts Express in production mode (serves `client/dist/` if built) |

## Pages

| URL | What it is |
| --- | --- |
| `/` | Hero with live GST invoice demo, audience, features, how it works, pricing (`₹7,000` inclusive of GST), Get Billora (trial / buy / log in), FAQ |
| `/#trial`, `/#buy`, `/#login` | Scrolls to Get Billora and opens that tab |
| `/thank-you` | After trial sign-up or verified purchase: issued key + platform downloads (`/api/download/:platform`) |
| `/account` | Customer portal showing licence key, trial days remaining, downloads and order history |
| `/admin` | Password-protected Admin dashboard for trial sign-ups and orders (CSV export, trial status updates) |
| `/privacy`, `/terms`, `/refund` | Legal pages (placeholder copy in `client/src/content/legal.ts`) |

## Key behaviour implemented

- **MongoDB + Mongoose persistence**: `Trial`, `Order`, `User`, and `DownloadLog` models in `server/models/`.
- **7-day free trial**: server-side validation, one trial per email + normalised mobile number, generated `BILL-TRL-*` key.
- **Razorpay checkout**: server calculates price (`₹7,000` inclusive of GST), verifies HMAC signatures in `POST /api/orders/verify` and `POST /api/orders/webhook`, issues `BILL-PRO-*` licence keys, and converts matching trials. Includes a signed sandbox checkout modal when `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` are not yet set in `server/.env`.
- **Auth & Admin protection**: `bcryptjs` password hashing, `httpOnly` JWT cookie sessions, password reset tokens, and `requireAdmin` protection on `/api/admin/*`.
- **Content placeholders**: marketing/company copy remains centralized in `client/src/content/` (`PLACEHOLDERS.md`).
