# Petora Web — Frontend Application

Modern Next.js Progressive Web App (PWA) for the **Petora** discovery and lead-generation marketplace.

## Tech Stack
- **Framework:** Next.js 15 (App Router), React 19, TypeScript (Strict Mode)
- **Styling:** Tailwind CSS, PostCSS
- **Animations:** Framer Motion
- **State & Data Fetching:** TanStack React Query v5, Zustand
- **Forms & Validation:** React Hook Form, Zod
- **Icons:** Lucide React
- **Notifications:** React Hot Toast
- **HTTP Client:** Axios (Interceptors for Gateway JWT authentication at `http://localhost:5050`)

## Brand Design System
- **Forest Green:** `#145A37` (Primary, headers, buttons)
- **Leaf Green:** `#58A85B` (Accents, badges, positive status)
- **Off-White:** `#F6F8F3` (Background canvas)
- **Gold Accent:** `#D9A441` (Featured tags, star ratings, premium subscription badges)
- **Aqua Accent:** `#0C8FA0` (Aquatics category highlights)

## Key Pages & Workflows
1. **Homepage (`/`):** Cinematic motion hero carousel (Pets, Birds, Aquatics, Plants) with 5.5s autoplay, Category grid, Featured listings, Value propositions, Transporter spotlight.
2. **Explore (`/explore`):** Faceted search & filter catalog with category, city, wholesale MOQ, and sorting controls.
3. **Listing Details (`/listings/[id]`):** Media gallery, dynamic attributes, seller trust badges, and protected contact unlock prompt.
4. **Enquiry & Contact Unlock Modal:** Crucial lead generation flow (submits enquiry $\rightarrow$ unlocks seller phone and WhatsApp direct links with click tracking).
5. **Seller Onboarding (`/seller/onboarding`):** Guided 5-step wizard (Business Info, Contacts, License & Documents, Subscription, Storefront).
6. **Seller Dashboard (`/seller/dashboard`):** Real-time KPIs, listing quota bar, direct WhatsApp/Call click counters, conversion funnels (View-to-Enquiry, Enquiry-to-Booking, Booking-to-Sale), and external payment recording modal.
7. **Seller Subscriptions (`/seller/subscriptions`):** Plan comparison (Starter, Pro, Business), active quota usage, and tier upgrades.
8. **Customer Hub (`/account/enquiries`):** Re-access unlocked seller contacts, call directly, or chat on WhatsApp.
9. **Delivery Directory (`/delivery`):** Independent climate-controlled animal transport providers.
10. **Authentication (`/auth/login`, `/auth/register`):** Single identity model supporting both buyer and seller roles.

## Running Locally
```bash
# Install dependencies
npm install

# Start development server on port 3000
npm run dev

# Build production bundle
npm run build

# Start production server
npm start
```
