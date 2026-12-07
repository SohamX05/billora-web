# Billora server (Express + MongoDB)

REST API for the Billora React frontend in `../client`. Request and response shapes live in `client/src/api/types.ts`.

## Stack & structure

Node.js + Express + MongoDB (Mongoose). Secrets live in `server/.env` (never commit `.env`).

```
server/
├─ package.json
├─ .env.example
├─ index.js                 server startup + graceful shutdown
├─ app.js                   Express app, helmet, CORS, rate limiting, routes
├─ config/
│  ├─ env.js                environment variables
│  ├─ db.js                 MongoDB connection (with dev embedded fallback)
│  ├─ pricing.js            ₹7,000 inclusive of GST (server source of truth)
│  └─ platforms.js          supported platforms & installer filenames
├─ models/
│  ├─ Trial.js
│  ├─ Order.js
│  ├─ User.js
│  └─ DownloadLog.js
├─ routes/
│  ├─ trials.js             POST /api/trials
│  ├─ orders.js             POST /api/orders, /api/orders/verify, /api/orders/webhook
│  ├─ auth.js               POST /api/auth/register, /login, /logout, /forgot-password, /reset-password, GET /me
│  ├─ admin.js              GET /api/admin/trials, /orders, /stats, PATCH /trials/:id (admin required)
│  └─ download.js           GET /api/download/:platform
├─ services/
│  ├─ razorpay.js           Razorpay order creation, HMAC verification + dev sandbox fallback
│  └─ email.js              Nodemailer SMTP + dev console preview fallback
├─ middleware/
│  ├─ auth.js               httpOnly JWT cookie verification + requireAdmin
│  └─ errorHandler.js
├─ scripts/
│  └─ hash-password.js      generate bcrypt hash for ADMIN_PASSWORD_HASH
├─ tests/
│  └─ api.test.js           end-to-end API tests
└─ downloads/               place real installers here (ignored by git)
```

## Setup

1. Copy `.env.example` to `.env`.
2. Generate an admin password hash:
   ```bash
   npm run hash-password -- "YourAdminPassword"
   ```
   Paste the output into `ADMIN_PASSWORD_HASH` in `server/.env`.
3. Install dependencies and start:
   ```bash
   npm install
   npm run dev
   ```
   The server connects to `MONGODB_URI` (`mongodb://127.0.0.1:27017/billora` by default). In development, if local `mongod` is not running and `MONGODB_FALLBACK_IN_MEMORY=true`, it starts an embedded local MongoDB persisted under `server/.data/mongodb`.
