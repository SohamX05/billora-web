# Placeholders and demo-only parts

Everything below must be replaced or finished before the site goes live.
In the code, search for `MADE-UP:`, `DEMO-ONLY:` and `TODO(backend):`.

## Confirmed by the owner (real)

- Product name **Billora**, target customers (small businesses and shop owners in India)
- Price **₹7,000, one-time**, single plan
- **7-day** free trial
- Colour rule 60 / 30 / 10 (white / peach / complementary accent)

## Made-up content (replace with real information)

| What | File |
| --- | --- |
| Tagline “Bills in seconds. Books in order.” and short description | `client/src/content/site.ts` |
| Company legal name, address, email, phone, WhatsApp number, GSTIN, support hours | `client/src/content/site.ts` |
| Logo (the “B” mark and wordmark) and favicon | `client/src/components/layout/Logo.tsx`, `client/public/favicon.svg` |
| All 8 features | `client/src/content/features.ts` |
| “Who it’s for” text and the 3 steps (setup time, activation wording) | `client/src/content/features.ts` |
| Plan name “Billora Lifetime Licence”, “No yearly fees” note, the “What you get” list (incl. “1 computer”, “1 year of updates”) | `client/src/content/pricing.ts` |
| Whether ₹7,000 includes GST. Currently **no tax is added**; add `{ label: 'GST', percent: 18 }` to `taxes` and the site will show ₹8,260 | `client/src/content/pricing.ts` |
| All FAQ answers | `client/src/content/faq.ts` |
| Platform list (Windows, macOS, Linux, Android, iPhone, Web), versions, sizes, requirements | `client/src/content/platforms.ts` |
| Sample shop “Sharma General Store” and items in the hero invoice | `client/src/content/invoiceDemo.ts` |
| Business type options in forms | `client/src/lib/validation.ts` |
| Privacy, Terms and Refund policy text (**needs a lawyer**) | `client/src/content/legal.ts` |
| SEO title, description, social-share image and site URL (`example.com`) | `client/index.html` |
| Admin page rows (fake people and orders) | `client/src/content/adminDemo.ts` |

## Demo-only behaviour (not functional)

| What | Where | What it does now |
| --- | --- | --- |
| Free trial form | `components/forms/TrialForm.tsx` → `api/index.ts` `startTrial` | Validates in the browser, then shows a fake trial key. Nothing is saved or emailed. One-trial-per-business is **not** enforced. |
| Purchase / checkout | `components/forms/PurchaseForm.tsx` → `api/index.ts` `createOrder` | **No payment gateway is connected and no money is taken.** It always “succeeds” and shows a fake licence key. |
| Log in | `components/forms/LoginForm.tsx` → `api/index.ts` `login` | Always shows “Log-in isn’t connected yet”. No accounts exist. |
| Forgot password | `LoginForm.tsx` | Shows a demo message. |
| Download buttons | `content/platforms.ts` | Links point to `#download-…` anchors. **There is no installer yet.** |
| Trial / licence keys | `pages/ThankYouPage.tsx` | Random fake strings. The software does not check them. |
| Admin page `/admin` | `pages/AdminPage.tsx` | **Anyone can open it.** Shows fake data. CSV export works on that fake data. |
| WhatsApp chat button | `components/layout/WhatsAppButton.tsx` | Opens WhatsApp with a placeholder number. |
| Mock API switch | `client/.env.example` (`VITE_USE_MOCK_API`) | Defaults to mock mode. |

## Backend work still to do (`TODO(backend)`)

- Express + MongoDB API (`server/README.md` has the planned routes and models)
- Server-side validation of every form (the browser checks can be bypassed)
- One trial per email + phone, trial expiry, licence key generation
- Payment gateway order creation and **server-side signature verification**
- Emails: trial key, licence key, GST invoice for the purchase
- Customer accounts and log-in (session cookie)
- Admin authentication for `/admin`
- Serving or tracking installer downloads
- Hosting / deployment (not decided)
