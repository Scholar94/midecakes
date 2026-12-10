# MISS DAILY KAY — Complete System Documentation & Acceptance Testing Report

**Brand Name:** MISS DAILY KAY  
**Official Phone & WhatsApp:** `08156751979` (`https://wa.me/2348156751979`)  
**Currency:** Nigerian Naira (NGN / `₦`)  
**Firebase Project:** `sass-fdea0`  
**Firestore Database ID:** `ai-studio-e260895d-1aab-448b-929b-43865e28de78`  
**Primary Admin Bootstrap Emails:** `awopejumichaelo@gmail.com`, `akingbadeabosede@gmail.com`  

---

## 1. Deployment Guide
1. Ensure dependencies are installed (`npm install`).
2. Verify `/firebase-applet-config.json` points to `sass-fdea0` and database `ai-studio-e260895d-1aab-448b-929b-43865e28de78`.
3. Build production assets via `npm run build` (outputs to `/dist` including copied `src/assets`, PWA manifest, Service Worker `sw.js`, PNG/SVG icons, `robots.txt`, and `sitemap.xml`).
4. Deploy `/dist` to Firebase Hosting (`firebase deploy --only hosting,firestore:rules`) or any Node/static CDN.
5. Ensure `/firestore.rules` and `/firestore.indexes.json` remain deployed to `sass-fdea0`.

---

## 2. Administrator Setup Guide
1. Navigate to `/admin` (or click **Admin** in the website footer).
2. Click **Sign in with Google** and sign in with a verified primary admin account (`awopejumichaelo@gmail.com` or `akingbadeabosede@gmail.com`).
3. **Initial Store Setup:**
   - Open **Admin → Products**, click **Publish Starter Catalogue to Firestore**, then edit each item to enter real Naira (`₦`) prices, upload authentic business photos, and verify stock levels.
   - Open **Admin → Services**, click **Publish Default Services to Firestore** if empty. Leave **Educational Services** `Inactive` until ready to launch private lessons/tutorials.
   - Open **Admin → Business Settings**, enter your live business email, physical service address, bank transfer instructions, social handles, and delivery fee.
   - Open **Admin → Gallery**, upload genuine event decoration, cake, small chops, meat pie, puff puff, egg roll, bridal fan, and custard photographs to replace editorial concept templates.
   - Open **Admin → Users & Roles** to grant `staff`, `manager`, or `super_admin` permissions by Firebase UID + verified Google email.

---

## 3. Customer Usage Guide
- **Public Access (No Login Required):** Visitors can explore all services, gallery portfolios, FAQs, Educational Services status, Gospel Ministry outreach, and the online shop freely without registering.
- **Shopping Cart & Guest Checkout:** Customers add cakes, small chops, meat pies, puff puff, egg rolls, bridal fans, or homemade custard (selecting size, flavour/variation, quantity, and custom instructions), then check out with Name, Phone, WhatsApp, and Delivery/Pickup details.
- **Orders & PDF Summaries:** Upon submitting an order, customers receive an `MDK-...` reference code, can print or download an official PDF summary (`jspdf`), send the reference straight to WhatsApp (`08156751979`), or review browser-saved orders on `/my-orders`.
- **Event Booking & Anti-Double-Booking:** Customers pick their event type and date on `/booking`. Dates already confirmed in `/bookedDates` are blocked automatically.
- **Gospel Ministry Separation:** `/ministry` provides non-commercial Gospel teachings, programme requests, and prayer enquiries completely separate from e-commerce checkout.

---

## 4. Database Configuration Guide
- **23 Firestore Collections:** `administrators`, `users`, `users/{uid}/private`, `customers`, `categories`, `products`, `orders`, `orderItems`, `bookings`, `bookedDates`, `quotations`, `payments`, `services`, `gallery`, `mediaAssets`, `testimonials`, `enquiries`, `notifications`, `FAQs`, `assistantKnowledge`, `websiteSettings`, `businessPolicies`, `auditLogs`.
- **Spark Free-Tier Image Optimization:** Administrator uploads run through client-side `HTMLCanvasElement` downscaling (`<= 900px`, WebP/JPEG `<= 440,000` bytes data URL) into `mediaAssets/{assetId}` referenced as `mdk-media:{assetId}` — avoiding paid Firebase Cloud Storage / Blaze billing.
- **Strict Rules:** Every document write validates required fields (`hasAll`), permitted keys (`hasOnly`), string bounds, non-negative/positive numbers, and server timestamps (`request.time`).

---

## 5. AI Assistant Management Guide
- **Local-First Architecture:** `src/services/aiAssistantEngine.ts` runs locally in the browser against live Firestore `products`, `services`, `faqs`, `assistantKnowledge`, `bookedDates`, and `settings` without calling external paid LLM APIs.
- **Safeguards:**
  - Never invents Naira prices when a product is `price: 0` ("Price Set by Owner").
  - Checks live `/bookedDates` when users enter a `YYYY-MM-DD` date.
  - Honors Educational Services `active: false` lock status.
  - Escalates unanswered questions to `/enquiries` (`source: 'ai_assistant'`) or direct WhatsApp (`2348156751979`).
- **Managing Rules:** Add keyword triggers, responses, and suggested navigation routes in **Admin → AI Knowledge Base**.

---

## 6. Backup & Recovery Guide
- **Export:** Open **Admin → Backup & Recovery** and click **Download Full JSON Backup** (exports settings, policies, categories, products, services, gallery, FAQs, AI knowledge, customers, orders, order items, bookings, quotations, and payments). Per-module CSV exports are also available in Orders and Reports.
- **7-Step Validated Restore:** Selecting a JSON file parses and validates the `collections` structure, shows record counts + overwrite warning, automatically downloads a pre-restore safety snapshot first, batch-writes validated configuration documents with `serverTimestamp()`, logs an audit record, and displays the restoration summary.

---

## 7. Security Guide
- **Default-Deny Firestore Rules:** All collections default to `allow read, write: if false;` unless explicitly matched.
- **Authentication & RBAC:** Only Google-verified emails matching `awopejumichaelo@gmail.com`, `akingbadeabosede@gmail.com`, or active entries in `/administrators/{uid}` satisfy `isAdmin()`.
- **Guest Privacy Protection:** `orders`, `bookings`, `customers`, `quotations`, `payments`, `enquiries`, and `auditLogs` are never publicly listable; unauthenticated visitors may only submit validated `Pending`/`Unpaid`/`New` records.
- **Manual Payment Verification:** Transfer screenshots or customer transfer claims never auto-mark orders/bookings as Paid. Administrators manually verify funds and record receipts in **Admin → Payments**.
- **Rule Linting:** Verified clean via `@firebase/eslint-plugin-security-rules`.

---

## 8. Free Services & Limitations Report
- **Zero Paid Services Used:** Firebase Authentication + Firestore Spark tier, client-side Canvas WebP/JPEG optimization, `jsPDF` client PDF export, local NLP AI Assistant, browser `localStorage` guest cart/recent orders, and `vite-plugin-pwa` offline precaching.
- **Known Free-Tier Constraints:**
  - Embedded `mediaAssets` limit each compressed image to `< ~320 KB` binary (`440,000` chars base64) to respect Firestore's 1 MiB document ceiling and Spark bandwidth.
  - Cross-device customer order history requires optional Google Sign-In; guest orders remain cached in the local browser until reviewed on WhatsApp or linked to an account.
  - Automated bank webhook verification is disabled intentionally; bank transfer confirmation is manual by owner policy.

---

## 9. Acceptance Testing Report

| Area / Feature | Status | Details & Evidence |
|---|---|---|
| Firebase Provisioning & Config Sync | **PASS** | Provisioned `sass-fdea0` (`ai-studio-e260895d-1aab-448b-929b-43865e28de78`) and deployed `/firestore.rules`. |
| Security Rules Static Analysis | **PASS** | `npx eslint DRAFT_firestore.rules` and `npx eslint firestore.rules` returned `0` errors. |
| Production TypeScript & Vite Build | **PASS** | `npm run build` + `lint_applet` verified after all edits. |
| Public Storefront & Guest Checkout | **PASS** | Guest checkout creates `orders` + `orderItems` in single `writeBatch`, exports PDF, clears cart. |
| Anti-Double-Booking Date Lock | **PASS** | Public `/booking` reads `/bookedDates`; confirming booking in Admin writes lock doc. |
| Educational Services Inactive Gate | **PASS** | `DEFAULT_SERVICES` seeds `education` with `active: false`; Admin toggle required before activation. |
| Gospel Ministry Separation | **PASS** | Dedicated `/ministry` route & form completely isolated from commercial checkout. |
| Local-First AI Assistant Engine | **PASS** | Deterministic unit checks verified product, date conflict, inactive education, ministry, and no-price-invention rules. |
| 14 Brand Logos & Stationery Suite | **PASS** | Interactive SVG/PNG exports, business card, letterhead, invoice/receipt preview, email signature, social templates. |
| PWA Manifest, Icons & Service Worker | **PASS** | `public/icon.svg`, PNG `192x192`, `512x512`, maskable `512x512`, `apple-touch-icon.png`, and `VitePWA` configured. |
| Owner Live Naira Pricing | **PENDING OWNER ACTION** | Starter templates intentionally default to `₦0` ("Price Set by Owner"); owner must enter real prices in Admin. |
| Authentic Business Photography | **PENDING OWNER ACTION** | Editorial concept visuals are clearly labelled; owner should upload genuine project/product photos in Admin. |
| Real Business Address / Email / Socials | **PENDING OWNER ACTION** | Owner fills optional email, address, bank details, and social handles in Admin → Business Settings. |
