# Level Up Arena — Platform Architecture & Developer Handover Guide

This document explains how the **Level Up Arena** multi-venue platform (Sale & Gladstone) is designed, wired, and deployed so any developer can safely maintain, extend, or launch it to production.

---

## 1. System Overview & Live Architecture

```mermaid
flowchart LR
  subgraph Public["Public Web (Vercel: levelup-arena-web)"]
    Sale["Sale Landing (/)"]
    Gladstone["Gladstone Landing (/gladstone/)"]
    Book["Booking Wizard (/book)"]
    Enquire["Enquiry & Cancel (/enquire, /cancel)"]
  end

  subgraph Admin["Staff Admin Portal (Vercel: levelup-arena-admin)"]
    AdminUI["React Admin SPA\nVenues, Prices, Slots, Bookings,\nNotices, Enquiries, Subscribers"]
  end

  subgraph API["Backend API (Vercel: levelup-arena-api)"]
    Express["Express 5 + Prisma 7\n/api/v1/*"]
    Outbox["Email Outbox Drainer"]
  end

  subgraph External["Managed Services"]
    Neon[("Neon PostgreSQL 16")]
    Resend["Resend Email API"]
    Stripe["Stripe (Prod) / Demo Gateway (Demo)"]
  end

  Sale & Gladstone & Book & Enquire -->|"/api/* rewrite"| Express
  AdminUI -->|"/api/* rewrite"| Express
  Express --> Neon
  Express --> Stripe
  Express --> Outbox --> Resend
```

### Deployed Services (Demo Environment)
| Service | Vercel Project | URL | Root Directory |
|---|---|---|---|
| **Web (Landing + Booking)** | `levelup-arena-web` | `https://levelup-arena-web.vercel.app` | `apps/web` |
| **Gladstone Landing (Hosted)** | `levelup-arena-web` | `https://levelup-arena-web.vercel.app/gladstone/` | `apps/web/public/gladstone` |
| **Gladstone Landing (Standalone)** | GitHub Pages (`lva-gladstone-demo`) | `https://rasalinduwara.github.io/lva-gladstone-demo/` | Standalone repo |
| **Admin Portal** | `levelup-arena-admin` | `https://levelup-arena-admin.vercel.app` | `apps/admin` |
| **Backend API** | `levelup-arena-api` | `https://levelup-arena-api.vercel.app` | `apps/api` |
| **Database** | Neon PostgreSQL 16 | Managed Postgres | `apps/api/prisma` |

---

## 2. Monorepo Structure

```text
├── apps/
│   ├── api/                 # Express 5 REST API + Prisma 7 schema & migrations
│   │   ├── prisma/          # schema.prisma, migrations/, seed/ (including venue media .webp)
│   │   └── src/
│   │       ├── vercel.ts    # Vercel serverless entrypoint (gateway + outbox + media)
│   │       ├── app.ts       # Express router wiring
│   │       ├── config/      # Zod-validated environment schema (env.ts)
│   │       ├── jobs/        # Outbox email drainer, refunds, reminders
│   │       └── modules/     # bookings, checkout, content, manage, payments, admin, etc.
│   ├── web/                 # Public marketing site (SSR prerendered) + Booking SPA
│   │   ├── public/gladstone/# Gladstone landing page (HTML/CSS/JS + live API sync)
│   │   └── src/
│   │       ├── App.tsx      # Main landing page
│   │       ├── BookShell.tsx# Shell for /book, /enquire, /cancel, /privacy, /terms
│   │       ├── LiveSite.tsx # Live polling for content + venue catalogue updates
│   │       ├── booking/     # 5-step booking wizard (Service, Time, Details, Pay, Confirmed)
│   │       ├── cancel/      # Self-service booking lookup & cancellation
│   │       ├── lead/        # Enquiry & newsletter forms
│   │       └── sections/    # Hero, ActivityPanel, Locations, Pricing, Parties, Gallery
│   └── admin/               # Staff & Manager React SPA
│       └── src/pages/       # Bookings, Venues, Pricing (+ Time Slots), Notices, Content, etc.
└── packages/
    ├── shared/              # Shared Zod contracts, pricing engine, availability engine, ref format
    ├── ui/                  # Shared design tokens (styles.css), TopBar, Nav, Footer, Button, Field
    └── emails/              # Transactional email templates (booking confirmation, cancel link, etc.)
```

---

## 3. Design System & Visual Tokens

All public pages (Sale, Gladstone, Booking, Enquire, Cancel) share the exact same brand tokens defined in `packages/ui/src/styles/tokens.css` (and mirrored in `apps/web/public/gladstone/styles.css`):

| Token | Value | Usage |
|---|---|---|
| `--navy-deep` | `#0a0e28` | Page background, footer shell, top bar |
| `--navy` | `#101540` | Elevated cards (Pricing, Locations, Footer venue cards, Booking widget) |
| `--lime` | `#c6ff33` | Primary CTAs, eyebrows, links, active tabs, highlights |
| `--magenta` | `#ff2a85` | Secondary accents, hover states, arcade badges |
| `--cricket` / `--pickleball` | Green / Teal | Activity category accents |
| `--gap-line` | `rgba(255, 255, 255, 0.12)` | Subtle `1px`/`2px` structural grid dividers |
| `--font-display` | `'Anton', sans-serif` | Uppercase display headings (`h1`, `h2`, section titles) |
| `--font-body` | `'Inter', sans-serif` | Body text, forms, pricing tables, UI controls |

### Unified Multi-Venue Footer
Every landing page and booking page renders the **same two-column venue footer** (`Level Up Arena Sale` | `Level Up Arena Gladstone`) with live-synced address, directions, opening hours, phone, email, venue-specific `Send an enquiry` link (`?location=<slug>`), and Google Maps `Get directions` link:
- **Sale & Booking:** `packages/ui/src/shell/Footer.tsx` + `apps/web/src/shell-props.ts` (`footerLocationOf`) + `apps/web/src/BookShell.tsx`.
- **Gladstone:** `apps/web/public/gladstone/index.html` (`[data-footer-locations]`) + `script.js` (`syncFooterLocations`).

---

## 4. Multi-Venue Booking & Pricing Design (Sale vs. Gladstone)

| Feature | Level Up Arena Sale (`sale`) | Level Up Arena Gladstone (`gladstone`) |
|---|---|---|
| **Activities** | Cricket Nets, Pickleball, Walk-in Arcade | Indoor Kids Play Area only (no Cricket/Pickleball) |
| **Primary Resource Type** | `LANE`, `COURT` (plus `BOWLING_MACHINE` add-on) | `PLAY_PASS` (auto-selected behind the scenes; no Lane/Court picker shown) |
| **Duration / Passes** | 30 / 60 / 90 min stepper (30-min increments) | **1 Hour Pass** (2 blocks), **2 Hour Pass** (4 blocks), **All Day Pass** (20 blocks) — no 30-min pass |
| **Pricing Model** | `dayType: 'ALL'` (flat per 30-min base or override) | Automatic **Mon–Fri (`WEEKDAY`) / Sat–Sun (`WEEKEND`)** pricing based on selected booking date (`$18/$23`, `$28/$33`, `$38/$43`; Adults with kids Free) |
| **Booking Reference** | `LVA-YYYY-000001` (6-digit sequential per year) | `LVA-YYYY-000001` (shared sequential counter) |

### Key Files for Multi-Venue Logic
- **Booking reference format:** `packages/shared/src/ref.ts` (`formatRef`, `REF_PATTERN` — generates `LVA-YYYY-NNNNNN` and accepts legacy `LUA-` refs).
- **Pricing engine:** `packages/shared/src/pricing.ts` (`calcPrice`, `pickRate`, `dayTypeForDate`).
  - On Step 1 (before a date is picked), `pickRate` falls back to the exact `WEEKDAY` pass rate before the base multiplier.
  - On Step 2 (once a date is picked), `dayTypeForDate` resolves `WEEKDAY` or `WEEKEND` automatically.
- **Availability engine:** `packages/shared/src/availability.ts` + `packages/shared/src/contracts/availability.ts` (`AvailabilityStart.free` includes `LANE`, `COURT`, `BOWLING_MACHINE`, `PLAY_PASS`).
- **Editable Venue Time Slots:** Stored in `VenueTimeSlot` table, managed in **Admin → Prices & Promos** (`apps/admin/src/pages/pricing/PricingPage.tsx` & `RatesGrid.tsx`), and consumed dynamically by `apps/web/src/booking/ServiceStep.tsx` (`DurationStepper`).
- **Deep linking:**
  - `/book?location=sale` or `/book?location=gladstone` pre-selects the venue (`apps/web/src/booking/BookingWizard.tsx`).
  - `/enquire?location=sale` or `/enquire?location=gladstone` pre-selects the enquiry venue (`apps/web/src/lead/EnquirePage.tsx`).

---

## 5. Live Admin-to-Website Data Sync

Changes saved in **Admin** flow live to the public pages without requiring a redeploy:

| Admin Section | Public API Endpoint | Where It Updates Live |
|---|---|---|
| **Venues / Locations** (Phone, Email, Address, Directions, Hours) | `GET /api/v1/public/catalogue` | Sale (`LiveSite`), Booking (`LiveSite`), Gladstone (`script.js` — TopBar, `#locations`, Footer) |
| **Prices & Promos** (Rates, Weekday/Weekend tiers, Time Slots) | `GET /api/v1/public/catalogue` & `/booking-options` | Sale Pricing, Gladstone Pricing (`#pricing`), Booking Step 1–4 quotes |
| **Notices** (Banners & Guidelines) | `GET /api/v1/public/notices` | Sale Landing, Booking Header & Venue Panels |
| **Bookings** | `POST /api/v1/bookings`, `/availability`, `/cancel` | Real-time slot locking & Admin Desk |
| **Enquiries** | `POST /api/v1/public/enquiries` | Submitted from `/enquire`, visible immediately in **Admin → Enquiries** |
| **Subscribers** | `POST /api/v1/public/newsletter/subscribe` | Submitted from Sale, Booking & Gladstone footers → **Admin → Subscribers** |

---

## 6. Payment Gateway (Demo Mode vs. Production Stripe)

### Demo Mode (Active when `APP_ENV !== 'prod'` and `STRIPE_SECRET_KEY` is a placeholder)
- **Backend:** `apps/api/src/modules/payments/demo-gateway.ts` (`createDemoGateway`, `evaluateDemoCard`) + `POST /api/v1/bookings/:id/demo-confirm` in `checkout.router.ts`.
- **Frontend:** `apps/web/src/booking/DemoPaymentPanel.tsx` renders a realistic card form with 1-click test cards:
  - Accepted Visa (`4242 4242 4242 4242`), Accepted Mastercard (`5555 5555 5555 4444`)
  - Insufficient Funds (`4000 0000 0000 9995`), Fraudulent (`4000 0000 0000 0002`), Expired (`4000 0000 0000 0069`), Invalid CVC (`000`), Invalid Luhn (`4111 1111 1111 1112`), Gateway Error (`4000 0000 0000 0341`).
- Confirmed demo bookings run through the **real** `confirmPayment()` transaction, creating `LVA-YYYY-NNNNNN` references and `PAID` records in Postgres.

### Switching to Real Stripe for Production Launch (Zero Code Changes)
1. In **Vercel → `levelup-arena-api`**, set:
   - `APP_ENV=prod`
   - `STRIPE_SECRET_KEY=sk_live_...`
   - `STRIPE_WEBHOOK_SECRET=whsec_...` (webhook URL: `https://<your-api-domain>/webhooks/stripe`)
2. In **Vercel → `levelup-arena-web`**, set:
   - `VITE_STRIPE_PK=pk_live_...`
3. Redeploy API first, then Web. Real Stripe Elements activates automatically and `/demo-confirm` returns `404` in `prod`.

---

## 7. Email Delivery (Resend + Transactional Outbox)

- All transactional emails (booking confirmation, cancellation manage link, enquiry receipts, newsletter confirm) are written into the Postgres `email_outbox` table inside the business transaction (`apps/api/src/jobs/outbox.ts`).
- On Vercel serverless (`apps/api/src/vercel.ts`), `nudgeOutbox()` awaits `drainOutbox()` (capped at 4s) so emails send immediately before the lambda exits.
- **Demo settings:** `MAIL_TRANSPORT=resend`, `MAIL_FROM_ADDRESS=onboarding@resend.dev`, `MAIL_ALLOWLIST` + `MAIL_CATCHALL` set to the demo owner's Resend email.
- **Production launch checklist:**
  1. Verify your domain (e.g. `leveluparena.com.au`) in Resend.
  2. Set `MAIL_FROM_ADDRESS=noreply@leveluparena.com.au` and `APP_ENV=prod` on `levelup-arena-api`.

---

## 8. Deployment & Build Order Notes

1. **Always deploy `levelup-arena-api` BEFORE `levelup-arena-web`** whenever `@lua/shared` or `/api/v1/public/catalogue` changes, because `apps/web`'s build runs `pnpm --filter @lua/web content` against `CONTENT_API_URL`.
2. **Static venue media:** `apps/web/vercel.json` and `apps/admin/vercel.json` copy `apps/api/prisma/seed/media/*.webp` into `public/media/` at build time.
3. **Database migrations:** `apps/api/vercel.json` automatically runs `pnpm --filter @lua/api db:migrate:deploy` before building the API.
4. **Key Environment Variables (set in Vercel — never commit `.env` files):**
   - **API:** `DATABASE_URL`, `APP_ENV`, `PUBLIC_BASE_URL`, `ADMIN_BASE_URL`, `SESSION_SECRET`, `LINK_SIGNING_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `MAIL_TRANSPORT`, `RESEND_API_KEY`, `MAIL_FROM_ADDRESS`, `MAIL_ALLOWLIST`, `MAIL_CATCHALL`
   - **Web:** `CONTENT_API_URL`, `VITE_API_BASE=/api`, `VITE_STRIPE_PK` (for real Stripe)
   - **Admin:** `VITE_API_BASE=/api`

---

## 9. Quick "Where Do I Edit...?" Cheat Sheet

| Task | File(s) |
|---|---|
| Change Sale landing page sections | `apps/web/src/App.tsx`, `apps/web/src/sections/*` |
| Change Gladstone landing page | `apps/web/public/gladstone/{index.html,styles.css,script.js}` *(mirror to standalone repo if used)* |
| Change Booking Step 1–5 UI | `apps/web/src/booking/{ServiceStep,TimeStep,DetailsStep,PayStep,ConfirmedStep}.tsx` |
| Change Demo Payment test cards | `apps/web/src/booking/DemoPaymentPanel.tsx` & `apps/api/src/modules/payments/demo-gateway.ts` |
| Change Booking Reference format | `packages/shared/src/ref.ts` |
| Change Weekday/Weekend pricing rules | `packages/shared/src/pricing.ts` |
| Change Admin Pricing / Time Slots UI | `apps/admin/src/pages/pricing/{PricingPage,RatesGrid}.tsx` |
| Change shared Footer / Nav / Colors | `packages/ui/src/shell/{Footer,Nav,TopBar}.tsx` & `packages/ui/src/styles/tokens.css` |
| Change Email templates | `packages/emails/src/*` |
