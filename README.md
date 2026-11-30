# Safarnama Tours — Frontend

A Next.js App Router + TypeScript + Tailwind frontend based on the original Safarnama Tours project requirements PDF.

## Included scope

- 24 public website pages (including the home page and the themed 404 fallback)
- 6 customer portal pages
- English, Urdu and Arabic language selection with RTL layout for Urdu and Arabic
- PKR, USD, AED and EUR currency selection; indicative fallback rates are used until live rates can be refreshed
- Existing Explore page with destination filters, grid/map toggle and Leaflet / OpenStreetMap map
- Five-step trip planner and five-step booking demo
- Responsive floating navigation, footer, image galleries, forms, FAQ, reviews, visa information and customer portal UI
- GSAP ScrollTrigger reveal/parallax effects and reduced-motion support

## Routes

| Page | Route |
|---|---|
| Home | `/` |
| Explore | `/explore` |
| Destination detail | `/destinations/[slug]` |
| Tour packages | `/tours` |
| Package detail | `/tours/[slug]` |
| Tour guides | `/guides` |
| Guide profile | `/guides/[slug]` |
| Blog | `/blog` |
| Blog post | `/blog/[slug]` |
| About | `/about` |
| Contact | `/contact` |
| Custom trip planner | `/plan-my-trip` |
| Booking | `/book/[package]` |
| Booking confirmation | `/booking/confirmed/[id]` |
| Gallery | `/gallery` |
| Reviews | `/reviews` |
| FAQ | `/faq` |
| Visa information | `/visa-info` |
| Login / Register | `/login`, `/register` |
| Password reset | `/password/reset` |
| Legal pages | `/terms`, `/privacy`, `/refund-policy` |
| Customer dashboard | `/account` |
| My bookings | `/account/bookings` |
| Booking detail | `/account/bookings/[id]` |
| Wishlist | `/account/wishlist` |
| Profile and documents | `/account/profile` |
| Support tickets | `/account/support` |

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run start
```

## Frontend demo limitations

This is the frontend-only deliverable described in the PDF. Forms, login/register, booking, payment choices, newsletter, support tickets and customer account content use local demo interactions and sample data. They do not create real bookings, authenticate users, upload documents to a server, send email or charge payments. Connect these UI flows to the existing backend in the full-stack integration phase.

The original uploaded ZIP contained no local destination photo assets; travel imagery is therefore referenced from Unsplash URLs. Replace these with licensed client-supplied photography when available.

## Main source areas

- `app/` — route entry points
- `components/layout/` — shared header and footer
- `components/explore/` — destination search, filters, grid and map
- `context/` — language and currency providers
- `features/home/` — preserved home page implementation
- `features/pages/` — shared UI, translated sample data and page implementations
- `locales/` — shared navigation/footer language dictionaries
- `public/` — static assets (client photos can be added here)
