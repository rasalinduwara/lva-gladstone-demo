# Level Up Arena — Gladstone Landing Page Documentation

This repository contains the standalone **Level Up Arena Gladstone** landing page, designed to match the main `@lua/web` (Sale) design system and connect live to the shared Level Up Arena Booking & Admin platform.

> **Important:** A copy of this page is also hosted directly inside the main monorepo at `apps/web/public/gladstone/` (served at `https://levelup-arena-web.vercel.app/gladstone/`). Whenever you update this page, keep both copies in sync.

---

## 1. File Structure

```text
├── index.html          # Semantic HTML landing page (TopBar, Nav, Hero, Zones, Parties, Location, Pricing, Gallery, Footer)
├── styles.css          # Exact @lua/ui design tokens, responsive grid, pricing cards, and two-column multi-venue footer
├── script.js           # Interactive controls (dropdowns, mobile drawer, lightbox) + Live Admin API sync & Newsletter submit
└── assets/
    ├── logo.webp       # Official Level Up Arena logo
    ├── hero.jpg        # Gladstone hero banner
    ├── kids-play.jpg   # Indoor Kids Play Area image
    ├── cafe.jpg        # Arena Cafe image
    ├── arcade.jpg      # Neon Arcade Arena image
    ├── party-rooms.jpg # Private Party Rooms image
    └── prize-counter.jpg
```

---

## 2. Design System Tokens (`styles.css`)

The stylesheet mirrors `packages/ui/src/styles/tokens.css` so Gladstone and Sale look like one cohesive brand:

- **Backgrounds:** `--navy-deep: #0a0e28` (base), `--navy: #101540` (cards & footer venue blocks)
- **Accents:** `--lime: #c6ff33` (primary CTAs, headings, contact links), `--magenta: #ff2a85` (secondary accents)
- **Borders:** `--gap-line: rgba(255, 255, 255, 0.12)` (`2px` grid seams between cards)
- **Typography:** `Anton` (display uppercase headings) + `Inter` (body, forms, tables)
- **Responsive Breakpoints:** `1199.98px`, `1079.98px` (mobile nav drawer), `639.98px`, `479.98px`

---

## 3. Connections to the Booking & Admin Platform

### A. Outbound Navigation Links
- **Book Now / Book Play Pass / Book at Gladstone:** Links to `/book?location=gladstone` (or `https://levelup-arena-web.vercel.app/book?location=gladstone` when hosted standalone) → opens the booking wizard with **Level Up Arena Gladstone** pre-selected and **Indoor Kids Play Area** passes (1 Hour, 2 Hour, All Day).
- **Parties & Events / Send an Enquiry:** Links to `/enquire?location=gladstone` (or `?type=party&location=gladstone`) → pre-selects Gladstone on the enquiry form and saves to **Admin → Enquiries**.
- **Cancel a Booking:** Links to `/cancel`.

### B. Live Admin Data Sync (`script.js`)
On page load and whenever the browser tab regains focus (throttled to 5 seconds), `syncFooterLocations()` fetches `/api/v1/public/catalogue` (falling back to `https://levelup-arena-api.vercel.app/api/v1/public/catalogue` when hosted on GitHub Pages) and updates the DOM safely using `textContent` / DOM nodes:

| `data-*` Hook in `index.html` | Admin Source | What Updates Live |
|---|---|---|
| `[data-gladstone-phone]` | **Admin → Venues (Gladstone)** | TopBar phone number & `tel:` link |
| `[data-gladstone-name]`, `[data-gladstone-address]`, `[data-gladstone-hours]`, `[data-gladstone-contact]`, `[data-gladstone-maps]` | **Admin → Venues (Gladstone)** | "Find Us in Gladstone" location card |
| `[data-rate-item][data-rate-blocks]` | **Admin → Prices & Promos** | Children & Adults 60 Min / 120 Min / All Day (Mon–Fri / Sat–Sun) pass prices |
| `[data-footer-locations]` | **Admin → Venues (All open venues)** | Two-column Sale + Gladstone footer contact cards |
| `[data-newsletter-form]` | **Admin → Subscribers** | Posts directly to `POST /api/v1/public/newsletter/subscribe` |

If the API is offline or unreachable, the page gracefully keeps its static HTML fallback values.

---

## 4. How to Make Common Edits

- **Change text or images:** Edit `index.html` or replace files in `assets/` (keep filenames the same).
- **Change prices, phone, address, or opening hours:** Do **not** hardcode them — edit them in the **Admin Portal** (`https://levelup-arena-admin.vercel.app/`), and this page updates automatically. (Update the static fallback text in `index.html` only if you want the initial pre-fetch paint to match.)
- **Deploy changes:**
  - Push to `main` on `rasalinduwara/lva-gladstone-demo` → GitHub Pages auto-deploys in ~1 minute.
  - Copy updated `index.html`, `styles.css`, `script.js` into `apps/web/public/gladstone/` (switching absolute URLs back to relative `/book`, `/enquire`, `/gladstone/assets/...`) and push to `rasalinduwara/levelup-arena-platform`.
