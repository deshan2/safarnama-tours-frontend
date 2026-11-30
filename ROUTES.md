# Route inventory from the brief

The brief counts 24 public page requirements. Login and register are shown as two route URLs under one requirement row, so the actual public URL count is 25. The customer portal contains 6 routes.

## Public — 24 requirement pages
1. Home — `/`
2. Explore — `/explore`
3. Destination detail — `/destinations/[slug]`
4. Tour packages — `/tours`
5. Package detail — `/tours/[slug]`
6. Tour guides — `/guides`
7. Guide profile — `/guides/[slug]`
8. Blog list — `/blog`
9. Blog post — `/blog/[slug]`
10. About us — `/about`
11. Contact us — `/contact`
12. Custom trip planner — `/plan-my-trip`
13. Booking flow — `/book/[package]`
14. Booking confirmation — `/booking/confirmed/[id]`
15. Gallery — `/gallery`
16. Reviews — `/reviews`
17. FAQ — `/faq`
18. Visa and travel info — `/visa-info`
19. Login / Register — `/login`, `/register`
20. Password reset — `/password/reset`
21. Terms — `/terms`
22. Privacy — `/privacy`
23. Refund policy — `/refund-policy`
24. 404 page — `/404` (also wired to Next.js `not-found.tsx`)

## Customer portal — 6
25. Dashboard — `/account`
26. My bookings — `/account/bookings`
27. Booking detail — `/account/bookings/[id]`
28. Wishlist — `/account/wishlist`
29. Profile and documents — `/account/profile`
30. Support tickets — `/account/support`
