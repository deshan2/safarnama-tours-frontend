"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage, type Language } from "@/context/language-context";
import { useCurrency } from "@/hooks/use-currency";
import type { Currency } from "@/context/currency-context";

const navigation = [
  { key: "explore", href: "/explore" },
  { key: "guides", href: "/guides" },
  { key: "journal", href: "/blog" },
  { key: "about", href: "/about" },
  { key: "contact", href: "/contact" },
] as const;

const currencies: Currency[] = ["PKR", "USD", "AED", "EUR"];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const { currency, setCurrency } = useCurrency();

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 80);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const headerClass = scrolled
    ? "bg-[#002358]/95 shadow-lg shadow-[#002358]/10 backdrop-blur-xl"
    : "bg-[#002358]/20 backdrop-blur-md";

  return (
    <header className={`fixed inset-x-4 top-4 z-50 mx-auto w-[min(calc(100%-32px),1440px)] rounded-2xl border border-white/20 text-white transition-all duration-500 ${headerClass}`}>
      <div className="mx-auto flex h-[68px] w-full items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px]">
        <Link href="/" aria-label="Safarnama Tours home" className="group flex shrink-0 flex-col leading-none" onClick={() => setMenuOpen(false)}>
          <span className="font-[var(--font-heading)] text-[21px] font-bold tracking-[0.16em] sm:text-[24px]">SAFARNAMA</span>
          <span className="mt-2 text-[9px] font-semibold tracking-[0.38em] text-white/75">TOURS</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-5 2xl:gap-6 xl:flex">
          {navigation.map((item) => (
            <Link key={item.key} href={item.href} className={`whitespace-nowrap border-b-2 pb-1 text-[12px] font-semibold tracking-wide transition-colors hover:text-[#B6AA4E] ${pathname === item.href || (item.href !== "/explore" && pathname.startsWith(item.href + "/")) ? "border-[#B6AA4E] text-white" : "border-transparent text-white/90"}`}>
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 2xl:gap-3 xl:flex">
          <label className="sr-only" htmlFor="header-language">{t("language")}</label>
          <select
            id="header-language"
            value={language}
            onChange={(event) => setLanguage(event.target.value as Language)}
            className="max-w-[90px] cursor-pointer bg-transparent text-[12px] font-semibold text-white outline-none"
            aria-label={t("selectLanguage")}
          >
            <option value="en" className="text-[#0B1E38]">English</option>
            <option value="ur" className="text-[#0B1E38]">اردو</option>
            <option value="ar" className="text-[#0B1E38]">العربية</option>
          </select>

          <span className="h-5 w-px bg-white/30" />

          <label className="sr-only" htmlFor="header-currency">{t("currency")}</label>
          <select
            id="header-currency"
            value={currency}
            onChange={(event) => setCurrency(event.target.value as Currency)}
            className="cursor-pointer bg-transparent text-[12px] font-semibold text-white outline-none"
            aria-label={t("selectCurrency")}
          >
            {currencies.map((item) => (
              <option key={item} value={item} className="text-[#0B1E38]">{item}</option>
            ))}
          </select>

          <Link href="/about" className="ml-2 inline-flex h-11 items-center gap-3 rounded-full border border-white/70 px-5 text-[12px] font-bold text-white transition-all hover:bg-white hover:text-[#002358]">
            {t("learnMore")} <span aria-hidden="true" className="text-lg leading-none">↗</span>
          </Link>
          <Link href="/plan-my-trip" aria-label={t("planJourney")} className="grid h-11 w-11 place-items-center rounded-full border border-white/70 text-lg transition hover:bg-white hover:text-[#002358]">↗</Link>

          <Link href="/login" aria-label={t("myAccount")} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/60 text-lg transition-colors hover:bg-white hover:text-[#002358]">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="M5 20c.7-3.4 3.1-5.2 7-5.2s6.3 1.8 7 5.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </Link>
        </div>

        <button type="button" aria-label={menuOpen ? t("closeMenu") : t("openMenu")} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((current) => !current)} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 xl:hidden">
          <span className="flex w-5 flex-col gap-[5px]">
            <span className={`h-[2px] w-full bg-white transition-transform ${menuOpen ? "translate-y-[7px] rotate-45" : ""}`} />
            <span className={`h-[2px] w-full bg-white transition-opacity ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`h-[2px] w-full bg-white transition-transform ${menuOpen ? "-translate-y-[7px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>

      <div id="mobile-navigation" aria-hidden={!menuOpen} className={`fixed inset-0 -z-10 flex min-h-screen flex-col bg-[#002358] px-7 pb-10 pt-28 transition-all duration-500 xl:hidden ${menuOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-3 opacity-0"}`}>
        <nav aria-label="Mobile navigation" className="flex flex-1 flex-col justify-center gap-5">
          {navigation.map((item, index) => (
            <Link key={item.key} href={item.href} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)} className="flex items-center justify-between border-b border-white/15 pb-4 font-[var(--font-heading)] text-[25px] font-medium tracking-wide text-white">
              <span>{t(item.key)}</span>
              <span className="text-lg text-[#B6AA4E]">{String(index + 1).padStart(2, "0")}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-white/20 pt-6">
          <label className="flex items-center gap-2 text-sm text-white/70">
            {t("language")}
            <select value={language} onChange={(event) => setLanguage(event.target.value as Language)} className="bg-transparent font-semibold text-white outline-none" aria-label={t("selectLanguage")}>
              <option value="en" className="text-[#0B1E38]">English</option>
              <option value="ur" className="text-[#0B1E38]">اردو</option>
              <option value="ar" className="text-[#0B1E38]">العربية</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm text-white/70">
            {t("currency")}
            <select value={currency} onChange={(event) => setCurrency(event.target.value as Currency)} className="bg-transparent font-semibold text-white outline-none" aria-label={t("selectCurrency")}>
              {currencies.map((item) => (
                <option key={item} value={item} className="text-[#0B1E38]">{item}</option>
              ))}
            </select>
          </label>

          <Link href="/login" onClick={() => setMenuOpen(false)} className="ml-auto rounded-full border border-white/50 px-5 py-2 text-sm font-semibold">
            {t("myAccount")}
          </Link>
        </div>
        <Link href="/plan-my-trip" onClick={() => setMenuOpen(false)} className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-white px-6 text-sm font-bold text-[#002358] xl:hidden">
          {t("planJourney")} <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
