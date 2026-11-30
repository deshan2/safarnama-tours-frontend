"use client";

import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useLanguage } from "@/context/language-context";
import { useCurrency } from "@/hooks/use-currency";
import { apiRequest } from "@/lib/api";

const quickLinks = [
  { labelKey: "home", href: "/" },
  { labelKey: "explore", href: "/explore" },
  { labelKey: "tourPackages", href: "/tours" },
  { labelKey: "tourGuides", href: "/guides" },
  { labelKey: "ourJournal", href: "/blog" },
  { labelKey: "planMyTrip", href: "/plan-my-trip" },
];
const supportLinks = [
  { labelKey: "faq", href: "/faq" },
  { labelKey: "visaTravelInfo", href: "/visa-info" },
  { labelKey: "travelGallery", href: "/gallery" },
  { labelKey: "travellerReviews", href: "/reviews" },
  { labelKey: "terms", href: "/terms" },
  { labelKey: "privacyPolicy", href: "/privacy" },
  { labelKey: "refundCancellation", href: "/refund-policy" },
];

export function SiteFooter() {
  const { t, language, direction } = useLanguage();
  const { currency } = useCurrency();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSubscribeError(""); setSubmitting(true);
    try { await apiRequest("/newsletter/subscribe", { method: "POST", body: JSON.stringify({ email: email.trim() }) }); setSubscribed(true); setEmail(""); }
    catch (error) { setSubscribeError(error instanceof Error ? error.message : "Unable to subscribe right now."); }
    finally { setSubmitting(false); }
  }

  return (
    <footer
      dir={direction}
      lang={language}
      className="bg-[#002358] text-[#F9FDFD]"
    >
      <div className="mx-auto w-[min(100%-32px,1320px)] py-14 sm:py-16">
        <div className="grid gap-11 border-b border-white/15 pb-12 sm:grid-cols-2 lg:grid-cols-[1.25fr_.8fr_.9fr_1.15fr_1.2fr] lg:gap-8">
          <div>
            <Link href="/" className="inline-flex flex-col leading-none">
              <span className="font-[var(--font-heading)] text-[25px] font-bold tracking-[0.16em]">
                SAFARNAMA
              </span>
              <span className="mt-2 text-[9px] font-semibold tracking-[0.38em] text-white/65">
                TOURS
              </span>
            </Link>
            <p className="mt-6 max-w-[290px] text-[13px] leading-7 text-white/65">
              {t("footerDescription" as never) ||
                "Licensed tour operator arranging international and domestic trips with Pakistani hospitality."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/75 transition hover:border-[#B6AA4E] hover:text-[#B6AA4E]"
              >
                <span className="text-lg font-bold">f</span>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/75 transition hover:border-[#B6AA4E] hover:text-[#B6AA4E]"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="17"
                  height="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle
                    cx="18"
                    cy="6"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/75 transition hover:border-[#B6AA4E] hover:text-[#B6AA4E]"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="currentColor"
                >
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/75 transition hover:border-[#B6AA4E] hover:text-[#B6AA4E]"
              >
                <span className="text-sm font-bold">in</span>
              </a>{" "}
            </div>
          </div>
          <div>
            <h2 className="mb-5 font-[var(--font-heading)] text-sm font-semibold">
              {t("quickLinks" as never) || "Quick links"}
            </h2>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-white/65 transition hover:text-white"
                  >
                    {t(link.labelKey as never)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-5 font-[var(--font-heading)] text-sm font-semibold">
              {t("support" as never) || "Support"}
            </h2>
            <ul className="space-y-3">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-white/65 transition hover:text-white"
                  >
                    {t(link.labelKey as never)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-5 font-[var(--font-heading)] text-sm font-semibold">
              {t("footerContact" as never) || "Contact"}
            </h2>
            <div className="space-y-4 text-[12px] leading-6 text-white/65">
              <p className="flex gap-2">
                <MapPin size={15} className="mt-1 shrink-0 text-[#B6AA4E]" />
                Office 12, 2nd Floor, Business Plaza, Blue Area, Islamabad
              </p>
              <p className="flex gap-2">
                <MapPin size={15} className="mt-1 shrink-0 text-[#B6AA4E]" />
                Gulberg III, Lahore · Clifton Block 5, Karachi
              </p>
              <a
                href="tel:+923001234567"
                className="flex items-center gap-2 hover:text-white"
              >
                <Phone size={14} />
                +92 300 1234567
              </a>
              <a
                href="mailto:info@safarnamatours.pk"
                className="flex items-center gap-2 hover:text-white"
              >
                <Mail size={14} />
                info@safarnamatours.pk
              </a>
              <p>{"Monday to Saturday, 10:00–19:00 PKT"}</p>
            </div>
          </div>
          <div>
            <h2 className="mb-4 font-[var(--font-heading)] text-sm font-semibold">
              {t("newsletter") || "Get seasonal deals"}
            </h2>
            <p className="mb-5 text-[13px] leading-6 text-white/65">
              {t("newsletterDescription" as never) ||
                "Travel inspiration, new routes and special offers—straight to your inbox."}
            </p>
            <form onSubmit={subscribe} className="space-y-3">
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t("emailPlaceholder" as never) || "Email address"}
                aria-label={t("emailPlaceholder" as never) || "Email address"}
                className="h-12 w-full rounded-xl border border-white/25 bg-white/10 px-4 text-sm text-white outline-none placeholder:text-white/45 focus:border-white"
              />
              <button disabled={submitting} className="h-11 w-full rounded-full bg-white px-5 text-sm font-bold text-[#002358] transition hover:bg-[#B6AA4E] disabled:opacity-60">
                {t("subscribe") || "Subscribe"}
              </button>
              {subscribeError && <p role="alert" className="text-xs text-red-200">{subscribeError}</p>}
              {subscribed && (
                <p role="status" className="text-xs text-[#D8D18D]">
                  {t("newsletterThanks" as never) ||
                    "Thank you for subscribing."}
                </p>
              )}
            </form>
          </div>
        </div>
        <div className="flex flex-col gap-5 border-b border-white/15 py-7 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[.16em] text-white/50">
              {"Payment methods"}
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                "VISA",
                "Mastercard",
                "JazzCash",
                "Easypaisa",
                "Bank transfer",
              ].map((method) => (
                <span
                  key={method}
                  className="rounded-md border border-white/20 px-3 py-1.5 text-[10px] font-semibold text-white/75"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[12px] text-white/65">
            <span>EN / UR / AR</span>
            <span>
              {t("currency" as never) || "Currency"}: {currency}
            </span>
            <Link href="/faq" className="hover:text-white">
              {t("faq" as never) || "FAQ"}
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-6 text-[11px] text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Safarnama Tours (Pvt.) Ltd.{" "}
            {t("footerRights" as never) || "All rights reserved."}
          </p>
          <p>
            {t("websiteBy" as never) || "Website by"}{" "}
            <span className="font-semibold text-white/80">
              TechWave Developers
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
