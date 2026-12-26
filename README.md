# OBA International Ltd — Logistics Platform

Production-ready freight-forwarding website and shipment management platform for
**OBA International Ltd**, Abeokuta, Ogun State, Nigeria.

- **Frontend:** React 19 + Vite, JavaScript, Tailwind CSS, React Router, Lucide React
- **Backend:** Firebase Authentication, Cloud Firestore, Firebase Storage
- **Serverless:** Vercel Serverless Functions (`/api`) with the Firebase Admin SDK (server-only)
- **Payments:** Paystack (transaction init, verification, signed webhooks)

---

## 1. Quick start

```bash
npm install
cp .env.example .env      # leave blank to run in demo mode
npm run dev               # http://localhost:5173
npm run build             # production build into dist/
npm run preview           # preview the production build
```

### Demo mode (no credentials required)

If the `VITE_FIREBASE_*` variables are **not** set, the app runs in **demo mode**:

- All data is stored in the browser (`localStorage` key `oba_demo_db_v1`) instead of Firestore.
- Payments are simulated (no real Paystack charge) and marked verified locally.
- A yellow banner is shown across the site while demo mode is active.
- Uploaded files are not persisted anywhere.

**Demo logins**

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@oba.com` | `admin123` |
| Customer | `customer@oba.com` | `customer123` |

**Demo tracking numbers:** `OBA-TRK-7X4M2N` (In Transit) · `OBA-TRK-2P9L5K` (Delivered)

Demo mode is only a preview harness. **No demo data is ever written to production
workflows** — once Firebase is configured, the entire app reads and writes real
Firestore data and the seeded demo records are never created.

---

## 1b. Homepage hero

The hero is built to the supplied brand reference: white wave under the navigation,
a photographic band (aircraft upper-right, container ship centre, freight truck
lower-right) with a deep-navy gradient on the left for the headline, the tracking
card, the handwritten "Connecting Worlds. Delivering Trust." line, a trust band and
a four-tile service strip.

Everything in it is editable in **Admin → Website Content**:

| Field | Controls |
| --- | --- |
| Hero Eyebrow / Hero Title (parts 1 & 2) | The small label and both headline lines (the first word of part 2 renders in brand orange) |
| Hero Subtitle | The supporting paragraph |
| Hero Image / Upload image | The photograph (`/hero-v2.jpg` by default) |
| Tagline (line 1 & 2) | The handwritten script line |
| Secondary Button Label | The outlined CTA (links to /services) |
| Hero Trust Bar | The four items along the bottom of the hero |
| Trusted Carriers + Carrier Strip Label | Carrier badges; the strip is hidden while the field is empty |

> The reference mock-up showed "220+ Countries" and DHL/FedEx/Aramex/UPS logos.
> Those are **not** published by default — they are unverified claims. Add the real
> numbers/partners in the admin fields above (carrier names render as text badges;
> add official logo files only with permission). The logo is an inline SVG
> placeholder (`src/components/Logo.jsx`) to be swapped for the official artwork.

## 2. Environment variables

Copy `.env.example` to `.env` and fill in real values. Never commit `.env`.

| Variable | Where used | Notes |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | Client | Firebase web config (safe to expose) |
| `VITE_FIREBASE_AUTH_DOMAIN` | Client | Firebase web config |
| `VITE_FIREBASE_PROJECT_ID` | Client | Firebase web config |
| `VITE_FIREBASE_STORAGE_BUCKET` | Client | Firebase web config |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Client | Firebase web config |
| `VITE_FIREBASE_APP_ID` | Client | Firebase web config |
| `PAYSTACK_SECRET_KEY` | **Server only** | Never prefix with `VITE_` |
| `PAYSTACK_PUBLIC_KEY` | Optional client display | Public key only |
| `FIREBASE_ADMIN_PROJECT_ID` | **Server only** | Service account |
| `FIREBASE_ADMIN_CLIENT_EMAIL` | **Server only** | Service account |
| `FIREBASE_ADMIN_PRIVATE_KEY` | **Server only** | Keep `\n` escapes; wrap in quotes |
| `PAYMENT_CURRENCY` | Server | Defaults to `NGN` |
| `PUBLIC_SITE_URL` | Server | Optional absolute URL for the Paystack callback (falls back to `VERCEL_URL`) |

> `PAYSTACK_SECRET_KEY` and all `FIREBASE_ADMIN_*` values are read **only** inside
> `/api` functions. They are never bundled into the client, and no `VITE_` prefix
> is used for them.

Set the server-side values in **Vercel → Project → Settings → Environment Variables**
(Production + Preview). Client values are baked in at build time, so redeploy after
changing them.

---

## 3. Firebase setup

1. Create a Firebase project and a **Web app**; copy the config values into the
   `VITE_FIREBASE_*` variables.
2. Enable **Authentication → Email/Password**.
3. Create **Cloud Firestore** (production mode) and **Storage**.
4. Deploy rules and indexes:

```bash
npm i -g firebase-tools
firebase login
firebase use <your-project-id>
firebase deploy --only firestore:rules,firestore:indexes,storage
```

5. Generate a **service account key** (Project settings → Service accounts →
   Generate new private key) and copy `project_id`, `client_email` and
   `private_key` into the `FIREBASE_ADMIN_*` variables on Vercel.

### Provisioning admin accounts (secure)

Public registration **always** creates `role: "customer"`. Admin access cannot be
self-assigned. To create an administrator:

1. Create the user in **Firebase Authentication → Users → Add user**.
2. In **Firestore → `users` → the new user's document** (UID), set:

```json
{ "fullName": "Full Name", "email": "admin@example.com", "role": "admin", "createdAt": "<ISO date>" }
```

3. The user signs in through the normal login page and is routed to `/admin`.

If Firestore rules block console writes, create the document while signed in as an
existing admin, or temporarily use the Firestore console with your owner account.

---

## 4. Firestore data model

| Collection | Purpose | Key fields |
| --- | --- | --- |
| `users` | Customer/admin profiles | `email`, `fullName`, `phone`, `role` (`customer` \| `admin`) |
| `bookings` | Shipment requests | `reference`, `userId`, route, package details, `status`, `trackingNumber` |
| `quotations` | Admin-issued quotes | `bookingId`, `amount`, `currency`, `description`, `validUntil`, `status` |
| `shipments` | Trackable shipments | `trackingNumber`, `bookingId`, `origin`, `destination`, `status`, `estimatedDeliveryDate` |
| `tracking_events` | Shipment updates | `shipmentId`, `status`, `location`, `description`, `internalNotes`, `timestamp` |
| `payments` | Verified Paystack payments | `reference`, `quotationId`, `amount`, `currency`, `status`, `channel`, `paidAt` |
| `services` | Website service cards | `title`, `description`, `icon`, `active`, `order` |
| `faqs` | Homepage FAQs | `question`, `answer`, `order` |
| `site_settings` | Company/hero content | `heroTitleA`, `heroTitleB`, `heroSubtitle`, `heroImage`, contact details, `currency` |
| `notifications` | Customer notifications | `userId`, `title`, `message`, `type`, `read` |
| `contact_messages` | Contact form submissions | `name`, `email`, `phone`, `subject`, `message` |

Composite indexes required by the queries are declared in
`firestore.indexes.json` (bookings, shipments, tracking events, quotations, payments).
Deploy them before going live, otherwise Firestore throws a "missing index" error.

### Booking status flow

`Pending Review → Quotation Sent → Awaiting Payment → Payment Confirmed →
Shipment Processing → In Transit → Arrived at Destination → Out for Delivery →
Delivered` (plus `Cancelled`).

An admin can move a booking to any status; adding a tracking event updates both the
shipment status and the parent booking so the customer dashboard stays in sync.

---

## 5. Payments (Paystack)

1. Admin creates a quotation for a booking → customer sees it in **My Quotations**.
2. Customer clicks **Pay Now** → `POST /api/paystack-init`.
3. The function re-reads the quotation **server-side**, checks ownership, then
   initializes the transaction with Paystack using **NGN** (configurable).
4. Customer pays on Paystack and returns to `/dashboard?reference=...`.
5. The client calls `POST /api/paystack-verify`, which asks Paystack for the
   transaction, then validates **reference, amount, currency, status and duplicates**
   before writing the `payments` record and setting the booking to
   **Payment Confirmed**.
6. `POST /api/paystack-webhook` accepts Paystack webhooks, validates the
   `x-paystack-signature` HMAC-SHA512 over the raw body, and applies the same
   idempotent confirmation logic.

Security properties:

- The client can never mark an order paid: Firestore rules deny client writes to
  `payments` and to payment-related booking fields.
- Amounts are always taken from the stored quotation — never from the request body.
- Duplicate references are rejected in both the verify endpoint and the webhook.
- Public endpoints (`/api/tracking`, Paystack endpoints) are rate-limited by IP.

**Paystack dashboard setup:** add your deployed webhook URL
`https://<your-domain>/api/paystack-webhook` under Settings → API Keys & Webhooks.

---

## 6. Serverless API

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/paystack-init` | POST | Initialize a Paystack transaction for a customer's quotation |
| `/api/paystack-verify` | POST | Verify a transaction and persist a confirmed payment |
| `/api/paystack-webhook` | POST | Signed webhook handler with duplicate protection |
| `/api/tracking` | GET | Public tracking lookup (`?number=OBA-TRK-...`), internal notes stripped |

All functions use `api/lib/admin.js` for Firebase Admin initialization, bearer-token
verification, rate limiting and JSON responses, and `api/lib/paystack.js` for the
single source of truth on confirming a payment. They fail closed with a `500` and an
explanatory message when credentials are missing — they never pretend to succeed.

**Module format:** `package.json` declares `"type": "module"`, so every file under
`/api` is written as an ES module (`import` / `export default`) with explicit `.js`
extensions. `firebase-admin` is a runtime dependency of those functions only; it is
never imported by frontend code, so it is not bundled into the browser build.

---

## 7. Security summary

- Firebase Auth (email/password) with role-based routing and `ProtectedRoute` /
  `GuestRoute` guards.
- Firestore rules (`firestore.rules`): owner-only access for bookings, quotations,
  shipments, payments and notifications; world-readable **only** for `services`,
  `faqs`, `site_settings`, `shipments` and `tracking_events` (public tracking);
  admin (`role == "admin"`) full access; write access to payments limited to the
  Admin SDK.
- Storage rules (`storage.rules`): booking uploads restricted to the owning user
  (max 10 MB, PDF/image/Word only) and website images to admins (max 5 MB,
  JPG/PNG/WebP). Admin → **Website Content → Hero Image** uploads straight to
  `website/` in Firebase Storage and saves the download URL to `site_settings`;
  in demo mode it stores a local data URL so the preview still works.
- Server-side verification of every payment; webhook signatures validated against
  the raw body.
- Rate limiting on public tracking and Paystack endpoints.
- Field-level validation in the rules: a booking must arrive as
  `status: "Pending Review"` with valid required fields, and contact messages are
  size-limited. Clients can never write payment fields.
- The public `/api/tracking` endpoint strips `internalNotes`. Firestore also allows
  anonymous reads of `shipments` / `tracking_events` so the tracking page can query
  by tracking number with the client SDK — if you prefer zero direct reads, route
  the tracking page exclusively through `/api/tracking` and lock those two
  collections down to admins.
- All forms validate client-side, and all privileged mutations are re-checked
  server-side.

---

## 8. Deployment (Vercel)

1. Push the repository to GitHub and import it in Vercel.
2. Framework preset: **Vite** · Build command `npm run build` · Output `dist`.
3. Add all environment variables (Section 2) to Production and Preview.
4. `vercel.json` already rewrites SPA routes to `index.html` and passes `/api/*`
   through to the serverless functions.
5. Deploy, then add the Paystack webhook URL.
6. Add your domain in Firebase **Authentication → Settings → Authorized domains**.

---

## 9. Project structure

```
api/                     Vercel serverless functions
  lib/admin.js           Firebase Admin init + auth helpers (server only)
  paystack-init.js       Start a Paystack transaction
  paystack-verify.js     Verify + persist a payment
  paystack-webhook.js    Signed webhook handler
  tracking.js            Public tracking API
public/                  Static assets (hero image, favicon)
src/
  components/            UI primitives, Navbar, Footer, Timeline, ScrollToTop
  context/AuthContext.jsx Firebase + demo auth provider
  data/demo.js           Demo seed data (demo mode only)
  lib/
    constants.js         Company info, statuses, defaults
    store.js             Unified data layer (Firestore ⇄ localStorage)
    payments.js          Paystack client helpers
    utils.js             Formatting, validation, id/reference generators
  pages/                 Home, Services, Track, About, Contact, Book,
                         Login, Register, CustomerDashboard, AdminDashboard
  App.jsx                Routes + guards
  index.css              Tailwind entry
firestore.rules          Firestore security rules
firestore.indexes.json   Composite indexes
storage.rules            Storage rules
vercel.json              SPA rewrite + API passthrough
```

---

## 10. Configuration still required before launch

These are deliberately **not** invented in code — they must come from the business:

1. **Firebase project + credentials** (client config and Admin service account).
2. **Paystack account** (secret key, public key, webhook registration, business
   verification for live payouts).
3. **Services list** — the four default cards (Air Freight, Sea Freight, Road
   Transport, Door-to-Door) reflect the booking form's shipment types. Confirm the
   final service list, wording and any additional services in
   **Admin → Website Content**.
4. **Destinations, pricing, transit times and delivery guarantees** — deliberately
   absent. Pricing is always issued as a quotation by an admin; no rates are
   hard-coded.
5. **Company details** — verified values are pre-filled (address, phone, business
   category). Add an official email address, WhatsApp number and opening hours if
   they differ from the placeholders shown in the footer/contact page (editable in
   **Admin → Website Content**).
6. **Logo** — the site currently renders a typographic OBA mark plus
   `public/favicon.svg`; replace with official brand assets when supplied.
7. **Google Maps embed** — uses a generic address query for the Abeokuta office;
   swap in the verified place link if you have one.
8. **Admin user provisioning** — follow Section 3 for each administrator.

---

## 11. What each dashboard can do

**Customer dashboard** (`/dashboard`, customers only): overview stats and
notifications, My Bookings, My Shipments (with progress modal), public tracking by
number, My Quotations with **Pay Now**, Payment History, editable Profile.

**Admin dashboard** (`/admin`, admins only):

- **Overview** — total/pending bookings, active and delivered shipments, verified
  revenue, recent bookings and payments.
- **Bookings** — search/filter, review full customer details, update status, create
  and send a quotation (notifies the customer), assign a tracking number.
- **Shipments** — tracking numbers and route, add tracking events (status, location,
  description, ETA, internal notes), which also update the booking status and notify
  the customer.
- **Payments** — all transactions with status and history.
- **Website Content** — edit hero text, upload the hero image, manage services and
  FAQs, set the default currency.
- **Messages** — contact-form submissions with a one-click email reply.

## 12. Quality checks performed

Verified against a running build: public tracking (valid + invalid numbers),
customer login/registration/logout, duplicate-email rejection, wrong-password
handling, route guards (`/admin` as a customer redirects to `/dashboard`),
booking submission with validation and prefill, demo Paystack checkout, admin
status changes, quotation creation, tracking-number assignment, tracking-event
creation appearing on the public tracking page with internal notes hidden, admin
content edits reaching the homepage, hero image upload, contact form → admin
Messages, and no horizontal overflow at 390 px.

## 13. Troubleshooting

| Symptom | Fix |
| --- | --- |
| Yellow demo banner won't go away | `VITE_FIREBASE_*` variables missing at build time — set them and redeploy |
| "Missing or insufficient permissions" | Deploy `firestore.rules` / `storage.rules`; check the user's `role` |
| "The query requires an index" | `firebase deploy --only firestore:indexes` |
| Payment stays "Awaiting Payment" | Check `PAYSTACK_SECRET_KEY`, webhook URL and Vercel function logs |
| Webhook returns 401 | Signature mismatch — the raw body must not be parsed before verification |
| 403 on `*.e2b.app` preview host | `vite.config.js` allows all hosts for sandbox previews; production is unaffected |
| `npm audit` warnings | They come from transitive Google/gRPC packages inside the Firebase SDKs. Bump `firebase`/`firebase-admin` to the latest versions on Vercel (Node 22 or 24) — the pinned versions here are the newest that install cleanly on Node 20. |

**Runtime versions:** Vercel → Node.js 22.x (or 24.x) is recommended. The pinned
`firebase@10.14.1` is the last release that installs without engine warnings on
Node 20, which is only relevant to local development in restricted sandboxes.
"# oba-international-limited" 
