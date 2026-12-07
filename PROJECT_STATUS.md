# Billora website: project status

**Stage:** Full-stack MERN implementation completed (`client/` + `server/`).

This file summarises what is implemented and what still requires owner/production inputs (listed in `PLACEHOLDERS.md`).

---

## 1. Summary

| Area | Status |
| --- | --- |
| Design, layout and all pages | Done |
| Responsive (mobile, tablet, desktop) | Done |
| Light mode and opt-in dark mode | Done |
| Live GST invoice demo in the hero | Done |
| Pricing (`₹7,000` one-time, inclusive of GST) | Done (synced client + server) |
| Express + MongoDB backend (`server/`) | Done (`Trial`, `Order`, `User`, `DownloadLog`) |
| Free trial form & duplicate email/phone guard | Done (wired to `POST /api/trials`) |
| Razorpay checkout + signature verification (+ dev sandbox fallback) | Done (`POST /api/orders`, `/verify`, `/webhook`) |
| Customer auth, registration, password reset & `/account` portal | Done (`httpOnly` JWT cookie + `bcryptjs`) |
| Admin protection for `/admin` | Done (`requireAdmin` + admin sign-in UI) |
| Installer download endpoint (`/api/download/:platform`) | Done (serves real files from `server/downloads/` when added, or setup manifest) |
| Transactional emails (Nodemailer SMTP + dev preview fallback) | Done (needs real SMTP creds in `.env` for live delivery) |
| Real company content, logo, legal text, installers, hosting | Pending owner assets / production config |

---

## 2. Production checklist before going live

1. Set `NODE_ENV=production`, a real `MONGODB_URI`, and a fresh `JWT_SECRET` in `server/.env`.
2. Generate a production `ADMIN_PASSWORD_HASH` via `npm --prefix server run hash-password -- "<password>"`.
3. Add real `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in `server/.env`.
4. Add SMTP credentials (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) in `server/.env`.
5. Place real installer binaries in `server/downloads/` (see `server/config/platforms.js`).
6. Replace placeholder company info, features, FAQ, and legal policies listed in `PLACEHOLDERS.md`.
