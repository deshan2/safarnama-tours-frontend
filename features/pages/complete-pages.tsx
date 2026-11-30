"use client";

import type { PageKind } from "./page-data";
import { AccountPage } from "./account-pages";
import { ConnectedDestinationDetail, ConnectedTourDetail, ConnectedBookingPage, ConnectedGuideDetail } from "./connected-detail-pages";
import { AboutPage, AuthPage, BlogDetail, BlogPage, BookingPage, ConfirmationPage, ContactPage, DestinationDetail, FAQPage, GalleryPage, GuideDetail, GuidesPage, LegalPage, NotFound, PlannerPage, ReviewsPage, TourDetail, ToursPage, VisaPage } from "./public-pages";

export function CompletePage({ page }: { page: PageKind }) {
  switch (page) {
    case "tours": return <ToursPage />;
    case "destination": return <ConnectedDestinationDetail />;
    case "tour-detail": return <ConnectedTourDetail />;
    case "guides": return <GuidesPage />;
    case "guide-detail": return <ConnectedGuideDetail />;
    case "blog": return <BlogPage />;
    case "blog-detail": return <BlogDetail />;
    case "about": return <AboutPage />;
    case "contact": return <ContactPage />;
    case "planner": return <PlannerPage />;
    case "booking": return <ConnectedBookingPage />;
    case "confirmed": return <ConfirmationPage />;
    case "gallery": return <GalleryPage />;
    case "reviews": return <ReviewsPage />;
    case "faq": return <FAQPage />;
    case "visa": return <VisaPage />;
    case "login": return <AuthPage mode="login" />;
    case "register": return <AuthPage mode="register" />;
    case "reset": return <AuthPage mode="reset" />;
    case "terms": return <LegalPage kind="terms" />;
    case "privacy": return <LegalPage kind="privacy" />;
    case "refund": return <LegalPage kind="refund" />;
    case "not-found": return <NotFound />;
    case "account":
    case "bookings":
    case "booking-detail":
    case "wishlist":
    case "profile":
    case "support": return <AccountPage kind={page} />;
    default: return <NotFound />;
  }
}
