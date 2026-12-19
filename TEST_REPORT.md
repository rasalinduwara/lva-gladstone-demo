# Level Up Arena — QA Test Report & Launch Suitability Assessment

**Test Date:** 2026-12-17  
**Environment Tested:** Live Demo on Vercel (`levelup-arena-web`, `levelup-arena-admin`, `levelup-arena-api`) + Neon PostgreSQL 16 + Resend + GitHub Pages (`lva-gladstone-demo`)  
**Overall Verdict:**
- **Client / Stakeholder Demo Readiness:** **PASS — READY TO SHARE NOW**
- **Public Production Launch Readiness:** **CONDITIONAL GO** *(all core features, UI, pricing, availability, and API flows pass; requires swapping 5 demo environment settings to live production credentials/domains before taking real customer payments)*

---

## 1. Executive Summary

| Area | Result | Notes |
|---|---|---|
| **Public Pages & Assets (18 URLs)** | **PASS (18/18)** | All routes & media assets return `200 OK`; 0 broken images |
| **Sale Landing Page (`/`)** | **PASS** | 19/19 images loaded, 0 console errors, two-column live footer, Gladstone links present |
| **Gladstone Landing Page (`/gladstone/` & GitHub Pages)** | **PASS** | 13/13 visible images loaded, 0 console errors, live-synced pricing, location card & footer |
| **Booking Flow — Gladstone (`/book?location=gladstone`)** | **PASS** | Pre-selects Gladstone, Kids Play Area only, 1hr/2hr/All Day passes, 37 weekday slots, dynamic weekday/weekend pricing |
| **Booking Flow — Sale (`/book?location=sale`)** | **PASS** | Pre-selects Sale, Cricket & Pickleball, Lane/Court picker & 30/60/90 min stepper untouched |
| **Simulated Payment Gateway (6 Decline Scenarios + Hold Release)** | **PASS (7/7)** | Exact HTTP status codes (`402`/`400`/`502`), hold preserved on decline, released cleanly on Back |
| **Enquiry & Cancel Pages (`/enquire`, `/cancel`)** | **PASS** | `?location=gladstone` pre-selects Gladstone; `/cancel` shows `LVA-2026-000001` placeholder, 0 console errors |
| **Admin Portal Auth & API (`/api/v1/auth/login`)** | **PASS** | Manager & Employee logins both return `200 OK`; unauthenticated `/admin/me` properly returns `401` |
| **Email Delivery (Resend + Outbox)** | **PASS (Demo Config)** | Resend API key live + serverless outbox draining awaited; ready for custom domain verification |

---

## 2. Detailed Test Results

### A. Route, Availability & Media Asset Checks
All public routes and static assets were verified live over HTTPS:

| URL | Status | Result |
|---|---|---|
| `https://levelup-arena-web.vercel.app/` | `200 OK` | PASS |
| `https://levelup-arena-web.vercel.app/gladstone/` | `200 OK` | PASS |
| `https://levelup-arena-web.vercel.app/book?location=gladstone` | `200 OK` | PASS |
| `https://levelup-arena-web.vercel.app/book?location=sale` | `200 OK` | PASS |
| `https://levelup-arena-web.vercel.app/enquire?location=gladstone` | `200 OK` | PASS |
| `https://levelup-arena-web.vercel.app/cancel` | `200 OK` | PASS |
| `https://levelup-arena-web.vercel.app/privacy` & `/terms` | `200 OK` | PASS |
| `https://levelup-arena-web.vercel.app/health` | `200 OK` | PASS |
| `https://levelup-arena-admin.vercel.app/` | `200 OK` | PASS |
| `https://rasalinduwara.github.io/lva-gladstone-demo/` | `200 OK` | PASS |
| Gladstone Assets (`logo.webp`, `hero-gladstone.jpg`, `kids-play.jpg`, `cafe.jpg`, `arcade.jpg`, `party-rooms.jpg`, `prize-counter.jpg`) | `200 OK` (7/7) | PASS |

### B. Live Browser Visual & Functional Verification
Verified in a live Chromium browser at desktop viewport (`1280x900`) on `https://levelup-arena-web.vercel.app`:

1. **Sale Landing (`/`) — PASS:**
   - Hero, activity panels, pricing, and all 19 `<img>` elements rendered with non-zero dimensions.
   - **Our locations** displays both **Level Up Arena Sale** and **Level Up Arena Gladstone**, including **Book at Gladstone** and **Explore Gladstone**.
   - Unified two-column **Sale | Gladstone** footer renders side-by-side.
   - **0 console errors** and **0 HTTP 4xx/5xx responses**.
2. **Gladstone Landing (`/gladstone/`) — PASS:**
   - All 13 visible images loaded cleanly; pricing displays Children (1–12) & Adults (13+) Mon–Fri / Sat–Sun passes (`$18/$23`, `$28/$33`, `$38/$43`, Adults with Kids: Free).
   - Unified two-column **Sale | Gladstone** footer renders side-by-side and syncs live from `/api/v1/public/catalogue`.
   - **0 console errors** and **0 HTTP 4xx/5xx responses**.
3. **Enquire (`/enquire?location=gladstone`) — PASS:**
   - Location dropdown pre-selects **Level Up Arena Gladstone** automatically from the URL.
   - **0 console errors**.
4. **Booking Wizard (`/book?location=gladstone`) — PASS (Steps 1–4 UI Verified):**
   - **Step 1 (`/book/activity`):** Gladstone pre-selected, **Indoor Kids Play Area** only, **1 Hour Pass / 2 Hour Pass / All Day Pass** buttons (no 30-min pass, no Lane/Court picker), running total `A$18`.
   - **Step 2 (`/book/time`):** Selecting `Fri 18 Dec 2026` loaded **37 available start times** (`9:30am`–`6:30pm`); selecting `9:30am` enabled Step 3.
   - **Step 3 (`/book/details`):** Submitting guest details placed a live hold and transitioned smoothly to Step 4 (`/book/pay`).
   - **Step 4 (`/book/pay`):** Rendered the **Simulated Payment Gateway** card form (Card number, Expiry, CVC, Name on card, `"Use a demo test card (click to fill)"`, Terms & Conditions, Indoor Kids Play Area Waiver, and Back button) with **0 errors**. *(Note: automated browser safety policy pauses before typing/submitting payment forms; all card scenarios were therefore verified directly against the live `/demo-confirm` API below.)*
5. **Cancel Page (`/cancel`) — PASS:**
   - Displays `LVA-2026-000001` reference placeholder; **0 console errors**.

### C. Pricing & Availability Engine Verification (Live API)
| Check | Expected | Observed | Result |
|---|---|---|---|
| Catalogue venues | `sale, gladstone` | `sale, gladstone` | PASS |
| Gladstone time slots | `1 Hour Pass (2), 2 Hour Pass (4), All Day Pass (20)` | `1 Hour Pass (2), 2 Hour Pass (4), All Day Pass (20)` | PASS |
| Gladstone Child 1 hr (Step 1 / Fri / Sat) | `1800c / 1800c / 2300c` | `1800c / 1800c / 2300c` | PASS |
| Gladstone Child 2 hr (Step 1 / Fri / Sat) | `2800c / 2800c / 3300c` | `2800c / 2800c / 3300c` | PASS |
| Gladstone Child All Day (Step 1 / Fri / Sat) | `3800c / 3800c / 4300c` | `3800c / 3800c / 4300c` | PASS |
| Gladstone 1 hr Fri availability (`PLAY_PASS`) | `> 0` slots | `37` slots | PASS |
| Gladstone All Day Fri availability (`PLAY_PASS`) | `1` slot (`9:30am`) | `1` slot | PASS |
| Sale Cricket 30m Fri availability (`LANE`) | `> 0` slots | `43` slots | PASS |

### D. Simulated Payment Gateway & Admin Auth Verification (Live API)
| Test Case | Expected | Observed | Result |
|---|---|---|---|
| Admin Manager Login (`POST /api/v1/auth/login`) | `200 OK` | `200 OK` | PASS |
| Admin Employee Login (`POST /api/v1/auth/login`) | `200 OK` | `200 OK` | PASS |
| Create Booking Hold (`POST /api/v1/bookings`) | `201`, `pi_demo_...`, `1800c` | `201`, `pi_demo_...`, `1800c` | PASS |
| Insufficient Funds (`4000 0000 0000 9995`) | `402` decline | `HTTP 402` | PASS |
| Fraudulent Card (`4000 0000 0000 0002`) | `402` decline | `HTTP 402` | PASS |
| Expired Card (`4000 0000 0000 0069`) | `402` decline | `HTTP 402` | PASS |
| Invalid CVC (`000`) | `402` decline | `HTTP 402` | PASS |
| Invalid Card Number (fails Luhn) | `400` validation | `HTTP 400` | PASS |
| Gateway Timeout (`4000 0000 0000 0341`) | `502` error | `HTTP 502` | PASS |
| Release Hold (`POST /api/v1/bookings/:id/release`) | `200`, `EXPIRED` | `200`, `EXPIRED` | PASS |

---

## 3. Suitability for Production Launch (Go / No-Go Checklist)

> [!IMPORTANT]
> The platform is **100% suitable for client demos and UAT right now**. Before launching publicly to real paying customers, complete the **5 mandatory launch items** below (all are configuration/environment swaps — no architectural rewrites needed).

### Mandatory Before Real Public Launch
1. **Connect Live Stripe Account (`APP_ENV=prod`):**
   - Set real `STRIPE_SECRET_KEY=sk_live_...`, `STRIPE_WEBHOOK_SECRET=whsec_...` (on `levelup-arena-api`), and `VITE_STRIPE_PK=pk_live_...` (on `levelup-arena-web`).
   - Switching `APP_ENV=prod` automatically disables the simulated demo payment gateway (`/demo-confirm` returns `404`) and enables real Stripe Elements.
2. **Verify Production Email Domain in Resend:**
   - Currently using `onboarding@resend.dev` with `MAIL_CATCHALL` (delivering to the demo owner's inbox).
   - For launch, verify `leveluparena.com.au` in Resend DNS and set `MAIL_FROM_ADDRESS=noreply@leveluparena.com.au`.
3. **Replace Demo Staff Accounts:**
   - Disable or remove `dev-manager@leveluparena.test` and `dev-employee@leveluparena.test` in **Admin → Staff**, and create real Manager/Employee accounts with strong passwords.
4. **Configure Custom Production Domains:**
   - Attach `leveluparena.com.au`, `admin.leveluparena.com.au`, and `api.leveluparena.com.au` in Vercel and update `PUBLIC_BASE_URL` and `ADMIN_BASE_URL`.
5. **Review Legal & Venue Content in Admin:**
   - Verify final **Terms & Conditions**, **Privacy Policy**, **Cancellation Policy**, **Venue Waivers**, and **Invoice/ABN Details** (required by `assertCheckoutReady` in `APP_ENV=prod`).

### Recommended Polish (Low Priority, Non-Blocking)
- **Additional HTTP Security Headers on Static Pages:** `Strict-Transport-Security` is already active on Vercel, but adding `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin` in `apps/web/vercel.json` and `apps/admin/vercel.json` is recommended for production hardening.
- **Hidden Lightbox Image Tag:** On `/gladstone/index.html`, the gallery lightbox modal uses an empty `<img src="" />` until opened (harmless, 0 errors); optionally omit the `src` attribute until an image is clicked.
- **Demo Database Cleanup:** Clear any test bookings, test enquiries, and test subscribers created during demo/UAT before opening to real customers.
