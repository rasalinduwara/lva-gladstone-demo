# Level Up Arena — Admin Portal User Guide

**Portal URL:** `https://levelup-arena-admin.vercel.app/`

This guide explains how to use every screen in the **Level Up Arena Admin Portal** for **Employees**, **Location Managers**, and **All-Venues Managers (Owners)**.

---

## 1. Signing In & Role Permissions

Sign in with your staff email and password at `https://levelup-arena-admin.vercel.app/`.  
What you see in the left sidebar depends on your **role** and **assigned venue(s)**:

| Feature / Screen | Employee | Location Manager | All-Venues Manager (Owner) |
|---|:---:|:---:|:---:|
| **Today** (Daily desk & check-in) | Assigned venue(s) | Assigned venue(s) | All venues |
| **Bookings** (Search, create, reschedule, cancel) | Assigned venue(s) | Assigned venue(s) | All venues |
| **Revenue & Utilisation** reports | — | Assigned venue(s) | All venues |
| **Refunds & cancellations** decisions | — | Assigned venue(s) | All venues |
| **Customers & Enquiries** | — | Assigned venue(s) | All venues |
| **Resources & equipment** (Add, Edit, Retire, Restore, Remove) | — | Assigned venue(s) | All venues |
| **Pricing & promos** (Rates, Time Slots, Promo Codes) | — | Assigned venue(s) | All venues |
| **Settings** (Opening hours, overrides, booking rules) | — | Assigned venue(s) | All venues |
| **Booking notices** (Banners & Guidelines) | — | Assigned venue(s) | All venues + Business-wide |
| **Venues** (Addresses, Phones, Emails, Directions, Features) | — | — | All venues |
| **Staff accounts** (Invite, assign venues, disable) | — | — | Business-wide |
| **Subscribers** (Newsletter list) | — | — | Business-wide |
| **Activity** (Audit log) | — | — | Business-wide |
| **Site content & Waivers** | — | — | Business-wide |

> [!TIP]
> **Switching Venues:** If you have access to more than one venue (Sale & Gladstone), use the **Venue selector** in the top header to switch between **Level Up Arena Sale**, **Level Up Arena Gladstone**, or **All venues**. Staff assigned to a single location (for example, Gladstone-only employees) are automatically locked to that venue.

---

## 2. Front-Desk Operations (Employees & Managers)

### A. Today (`/`)
Your live operational dashboard for the selected venue:
- **Daily Schedule Grid:** Shows every bookable lane, court, or play spot across opening hours, plus active bookings and maintenance blocks.
- **Check In / No-Show:** Click any booking on the grid to open its slide-over panel, check the customer in on arrival, or mark a no-show (which frees the slot).
- **Walk-in / Phone Booking:** Click **New Booking** to book a customer directly at the front desk (supports Pay on Arrival or Card/Cash at Counter, and bypasses the online lead-time window).
- **Log Maintenance:** If a lane, court, bowling machine, or play area needs repair, click **Log Maintenance** to block it immediately. If existing bookings overlap the block, the built-in conflict resolver lets you move, reschedule, or cancel them cleanly.

### B. Bookings (`/bookings`)
Search and manage all past, present, and upcoming bookings:
- **Search by Reference or Customer:** Look up bookings using the venue-specific reference (**`LVA-S-2026-000001`** for Sale, **`LVA-G-2026-000001`** for Gladstone), customer name, email, or date range.
- **Edit a Booking:** Click a row to view full details, payment status, accepted waivers/terms, and internal notes. From here you can **Move** to another resource, **Reschedule** to a new time, **Cancel**, or **Resend Confirmation Email**.

---

## 3. Manager Screens

### C. Revenue (`/revenue`) & Utilisation (`/utilisation`)
- View revenue totals, GST breakdowns, payment methods, and resource utilisation by date range and venue.
- Use the **Export CSV** button in the top bar whenever available to download spreadsheet reports for accounting.

### D. Refunds & Cancellations (`/refunds`)
- Displays customer cancellation requests that fall outside the free-cancellation window (e.g., within 24 hours of start time).
- Review the customer's message and booking details, then **Approve** (triggers refund via Stripe or marks manual refund) or **Decline**.

### E. Customers (`/customers`) & Enquiries (`/enquiries`)
- **Customers:** Search customer profiles and view their booking history.
- **Enquiries:** Shows party, birthday, school, and general enquiries submitted from the website (`/enquire`). Each enquiry is automatically tagged to **Sale** or **Gladstone** so the right venue team can follow up and mark it handled.

### F. Resources & Equipment (`/resources`)
Manage every lane, court, bowling machine, kit, and play spot at your venue:
- **Add Equipment:** Click **Add Equipment**, choose the type, name, detail, and whether it is bookable online.
- **Edit / Log Maintenance:** Click **Edit** to update name, details, or sort order, or **Log Maintenance** to take it temporarily offline.
- **Retire Equipment:** Inside **Edit**, you can retire an item (if future bookings exist, the resolver helps you move or cancel them first).
- **Restore or Remove Retired Equipment:** Switch the **Show** filter from **Current** to **All** to see retired items:
  - Click **Restore** to immediately bring an accidentally retired item back into service.
  - Click **Remove** to permanently delete a retired item and free its name for reuse *(note: items with past customer bookings cannot be permanently deleted to protect invoice history — use **Restore** instead).*

### G. Pricing & Promos (`/pricing`)
Prices are managed **per venue** (select **Sale** or **Gladstone** in the top venue selector first):
1. **Booking Time Slots:** Add, rename, reorder, or remove the pass/duration buttons shown to customers (for example, Gladstone's **1 Hour Pass**, **2 Hour Pass**, and **All Day Pass**).
2. **Rates Table:**
   - Enter prices in AUD (GST inclusive).
   - For **Gladstone**, use the **Mon–Fri / Sat–Sun** toggle at the top of the table to set weekday and weekend pass rates separately — the booking site automatically applies the right price based on the customer's chosen date.
   - Click **Save** — updated prices appear **immediately** on the booking pages and landing page pricing tables.
3. **Promo Codes:** Create percentage or fixed-dollar discount codes with optional expiry dates and usage caps.

### H. Settings (`/settings`)
Configure venue-specific operating rules:
- **Weekly Opening Hours:** Set open/close times or mark days closed.
- **Date Overrides:** Add public holiday closures or extended school-holiday hours with an optional customer-facing note.
- **Booking Rules:** Adjust minimum lead time (e.g., 15 minutes before start) and maximum advance booking window (e.g., 60 days ahead).
- **Invoice / Business Details:** Legal name, ABN, and GST registration (shown on customer receipts).

### I. Booking Notices (`/website/notices`)
- Create **Banner** notices (highlighted strips at the top of the landing and booking pages) or **Guideline** cards (shown below the booking widget, e.g., *"Socks are required in the Kids Play Area"*).
- Choose **Lime** (informational) or **Magenta** (urgent), and scope to a single venue or business-wide.

---

## 4. Owner / All-Venues Manager Screens

### J. Venues (`/venues`)
Manage the public profile of each location (**Sale**, **Gladstone**, or add future locations):
- Edit **Phone**, **Contact Email**, **Notification Email**, **Street Address**, **Parking / Directions note**, **Google Maps link**, **Intro Heading & Description**, and **On-site Features**.
- **Live Sync:** Any contact, address, or hours change saved here updates the **Sale landing page**, **Gladstone landing page**, **Booking pages**, and **every website footer** automatically — no developer or redeploy needed.

### K. Staff Accounts (`/staff`)
- **Invite Staff:** Click **Invite Staff**, enter their name and email, choose **Employee** or **Manager**, and select which venue(s) they can access (e.g., Gladstone only, Sale only, or All venues for Owners).
- **Edit / Disable:** Change a staff member's venue access or disable an account immediately (disabling signs them out everywhere).

### L. Subscribers (`/subscribers`) & Activity (`/activity`)
- **Subscribers:** View and export newsletter subscribers collected from the Sale, Gladstone, and Booking footers.
- **Activity:** Read-only audit trail recording who changed prices, edited venues, cancelled bookings, or modified staff accounts and when.

### M. Site Content (`/website/content`) & Waivers (`/website/waivers`)
- **Site Content:** Edit homepage headlines, About Us, Parties & Events, Reviews, Terms & Conditions, Privacy Policy, and Cancellation Policy. Use **Preview** to inspect drafts, then click **Publish** to push live.
- **Waivers:** Manage liability waivers (e.g., Indoor Kids Play Area waiver). Every time a waiver's wording is updated, customers are automatically required to tick the new version on Step 4 (Payment) before paying.

---

## 5. Your Own Account & Password

- Click your **name / Account** in the sidebar footer to update your profile or change your password.
- If you forget your password, click **Forgot password** on the sign-in screen to receive a password reset link by email.

---

## 6. Quick Troubleshooting

| Question | Answer |
|---|---|
| *I updated a phone number or price — when does the website update?* | **Immediately.** Venue contacts, hours, notices, and prices sync live on page load and tab focus. |
| *I edited homepage text in Site Content — why isn't it live yet?* | Site Content saves as a **Draft** first so you can preview safely. Click **Publish** when ready. |
| *I accidentally retired an equipment item and can't reuse its name.* | Go to **Resources & equipment**, change **Show** to **All**, and click **Restore** (or **Remove** if it has no past bookings). |
| *A Gladstone employee can't see Sale bookings.* | That's expected — venue-scoped accounts only see their assigned location. An All-Venues Manager can adjust access under **Staff accounts**. |
