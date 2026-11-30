# Safarnama Tours — Frontend v2 Architecture

This is a separate rebuild workspace. The original `frontend/` directory is not modified. The database and backend are outside this frontend-only scope.

## Architecture
- `app/`: Next.js route entry points and route layouts only.
- `features/`: domain-owned pages, components, sections and typed data.
  - `home/`: home composition and editorial sections.
  - `destinations/`: destination detail composition, independent section components, typed country records and country-specific data files.
  - `tours/`, `guides/`, `blog/`, `booking/`, `planner/`, `account/`, `support/`, `auth/`, `legal/`, `reviews/`, `company/`: independent page modules and data.
- `components/`: reusable UI primitives, shared sections, forms, site layout and loaders.
- `context/`: language, currency and wishlist state.
- `i18n/` + `locales/`: interface dictionaries and page-copy translations for English, Urdu and Arabic.
- `lib/`: currency helpers, media, GSAP setup and utility functions.
- `types/`: shared TypeScript contracts.

## Requirements translated into frontend scope
- 24 public pages and 6 customer portal pages.
- Responsive desktop and mobile layouts.
- English, Urdu and Arabic with RTL direction and typography for Urdu and Arabic.
- PKR, USD, AED and EUR currency switching with cached live exchange rates and indicative fallback rates.
- Explore destination filters, map/grid toggle, Leaflet map, load-more and shareable URL query state.
- Destination detail: gallery, facts, overview, attractions, packages, itinerary, weather, travel tips, related destinations and enquiry form.
- Tour list/detail, package comparison, itinerary, booking card, planner, five-step booking screens, confirmation, gallery, reviews, FAQ, visa info, auth/legal screens and six customer portal pages.
- GSAP + ScrollTrigger scroll reveals/parallax, with reduced-motion support.

## Supplied ZIP audit
The latest compact archive had 80 files and 30 route files, but 29 route files were small dispatchers. Page implementation and data were concentrated in large shared files. This v2 has separated the public page implementations into feature modules, moved the customer portal screens into six page modules, split shared UI primitives into components, and moved page data into domain-owned data files. The original Explore filters and Leaflet map system, language/currency contexts, Home implementation and GSAP setup have been retained as migration sources.

The larger `frontend.zip` contained generated `.next` build output and was not used as the clean source baseline.

## Destination data model
Each destination has its own file under `features/destinations/data/countries/`. The destination detail is composed from individual section components under `features/destinations/sections/`. Japan has been added as an extra destination because it was specifically requested in the project discussion; it is additional to the destinations named in the brief.

## Demo boundaries
All pages use sample/dummy content. Authentication, booking persistence, payment gateways, CRM delivery, email/WhatsApp notifications, PDF generation and secure document storage require backend integrations. The frontend does not claim these demo interactions are live services.
