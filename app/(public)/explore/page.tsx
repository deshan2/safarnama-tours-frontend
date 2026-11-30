"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Compass, Grid2X2, Map, Sparkles } from "lucide-react";

import { useLanguage } from "@/context/language-context";
import type { Destination } from "@/types/destination";
import { apiRequest } from "@/lib/api";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

import { ExploreSearch } from "@/components/explore/explore-search";
import {
  ExploreFilters,
  type ExploreFilterValues,
} from "@/components/explore/explore-filters";
import { ExploreGrid } from "@/components/explore/explore-grid";
import { ExploreMap } from "@/components/explore/explore-map";
import {
  exploreTranslations,
  type ExploreLanguage,
} from "@/components/explore/explore-translations";

export default function ExplorePage() {
  const router = useRouter();
  const { language } = useLanguage();

  const exploreLanguage = language as ExploreLanguage;
  const translations = exploreTranslations[exploreLanguage];

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  useEffect(() => { let active = true; apiRequest<any>("/explore").then((rows) => { if (!active) return; const list = Array.isArray(rows) ? rows : rows?.items ?? []; setDestinations(list.map((d: any) => { const byLocale = (locale: string) => d.translations?.find((x: any) => x.locale === locale) ?? d.translations?.[0] ?? {}; const en=byLocale("en"), ur=byLocale("ur"), ar=byLocale("ar"); const image=d.images?.[0]?.imageUrl ?? d.images?.[0]?.url ?? d.images?.[0]?.path ?? "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85"; const lat=Number(d.latitude??0), lng=Number(d.longitude??0); return { id:d.id, slug:d.slug, region:(String(d.region??"asia").toLowerCase().replace(/[^a-z]/g,"")), countryCode:d.countryCode??"", image, imageAlt:{en:en.name??d.country,ur:ur.name??d.country,ar:ar.name??d.country}, priceFromPKR:Number(d.packages?.[0]?.basePrice??0), tripTypes:Array.from(new Set<string>((d.packages??[]).map((p:any)=>String(p.type??"adventure").toLowerCase()))).filter((x)=>["beach","adventure","cultural","honeymoon","family"].includes(x)) as any, bestSeasons:String(d.bestSeason??"").toLowerCase().split(/[ ,·]+/).filter((x:string)=>["winter","spring","summer","autumn"].includes(x)) as any, visaCategory:"visa-assistance", coordinates:{lat,lng}, featured:!!d.isFeatured, content:{en:{name:en.name??d.country,country:d.country,tagline:en.summary??"Explore with Safarnama",description:en.description??""},ur:{name:ur.name??en.name??d.country,country:d.country,tagline:ur.summary??en.summary??"",description:ur.description??en.description??""},ar:{name:ar.name??en.name??d.country,country:d.country,tagline:ar.summary??en.summary??"",description:ar.description??en.description??""}}} as Destination; })); }).catch((e) => { if(active) setLoadError(e instanceof Error ? e.message : "Unable to load destinations."); }).finally(() => { if(active) setLoading(false); }); return () => { active = false; }; }, []);
  const [searchQuery, setSearchQuery] = useState("");
  const [view, setView] = useState<"grid" | "map">("grid");
  const [visibleCount, setVisibleCount] = useState(6);

  const [filters, setFilters] = useState<ExploreFilterValues>({
    region: "all",
    country: "all",
    tripType: "all",
    season: "all",
    budget: "all",
  });

  const countries = useMemo(
    () =>
      Array.from(
        new Set(
          destinations.map(
            (destination) => destination.content[exploreLanguage].country,
          ),
        ),
      ).sort(),
    [exploreLanguage],
  );

  const filteredDestinations = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase();

    return destinations.filter((destination) => {
      const content = destination.content[exploreLanguage];

      const matchesSearch =
        !normalizedQuery ||
        [
          content.name,
          content.country,
          content.tagline,
          content.description,
        ].some((value) =>
          value.toLocaleLowerCase().includes(normalizedQuery),
        );

      const matchesRegion =
        filters.region === "all" || destination.region === filters.region;

      const matchesCountry =
        filters.country === "all" || content.country === filters.country;

      const matchesTripType =
        filters.tripType === "all" ||
        destination.tripTypes.includes(filters.tripType);

      const matchesSeason =
        filters.season === "all" ||
        destination.bestSeasons.includes(filters.season);

      const price = destination.priceFromPKR;

      const matchesBudget =
        filters.budget === "all" ||
        (filters.budget === "low" && price < 150000) ||
        (filters.budget === "mid" && price >= 150000 && price <= 300000) ||
        (filters.budget === "high" && price > 300000 && price <= 500000) ||
        (filters.budget === "luxury" && price > 500000);

      return (
        matchesSearch &&
        matchesRegion &&
        matchesCountry &&
        matchesTripType &&
        matchesSeason &&
        matchesBudget
      );
    });
  }, [searchQuery, filters, exploreLanguage]);

  const visibleDestinations = filteredDestinations.slice(0, visibleCount);

  const easyVisaDestinations = destinations.filter(
    (destination) =>
      destination.visaCategory === "easy-visa" ||
      destination.visaCategory === "visa-assistance",
  );

  function openDestination(slug: string) {
    router.push(`/destinations/${slug}`);
  }

  function resetExplore() {
    setSearchQuery("");
    setFilters({
      region: "all",
      country: "all",
      tripType: "all",
      season: "all",
      budget: "all",
    });
    setVisibleCount(6);
  }

  return (
    <>
      <SiteHeader />

      <main className="min-h-screen bg-white">
        {/* Hero */}
        <section className="relative isolate flex min-h-[540px] items-center overflow-hidden bg-[#002358] px-5 pb-20 pt-32 sm:min-h-[600px] sm:px-8">
          <div
            className="absolute inset-0 -z-20 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2200&q=90')",
            }}
          />

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#00142f]/95 via-[#002358]/75 to-[#002358]/25" />

          <div
            dir={language === "en" ? "ltr" : "rtl"}
            className="mx-auto w-full max-w-7xl"
          >
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-white backdrop-blur-md">
                <Sparkles className="h-4 w-4" />
                {translations.badge}
              </span>

              <h1 className="mt-7 text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl">
                {translations.title}
                <span className="block text-[#9cc9ff]">
                  {translations.titleAccent}
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-white/80 sm:text-lg">
                {translations.description}
              </p>

              <div className="mt-9 max-w-2xl">
                <ExploreSearch
                  language={exploreLanguage}
                  translations={translations}
                  onSearch={(query) => {
                    setSearchQuery(query);
                    setVisibleCount(6);
                  }}
                />
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent" />
        </section>

        {/* Explore content */}
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#04439A]">
                {translations.badge}
              </span>

              <h2 className="mt-2 text-2xl font-bold text-[#002358] sm:text-3xl">
                {translations.filters}
              </h2>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setView("grid")}
                aria-pressed={view === "grid"}
                className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition ${
                  view === "grid"
                    ? "bg-white text-[#04439A] shadow-sm"
                    : "text-slate-500 hover:text-[#002358]"
                }`}
              >
                <Grid2X2 className="h-4 w-4" />
                {translations.gridView}
              </button>

              <button
                type="button"
                onClick={() => setView("map")}
                aria-pressed={view === "map"}
                className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition ${
                  view === "map"
                    ? "bg-white text-[#04439A] shadow-sm"
                    : "text-slate-500 hover:text-[#002358]"
                }`}
              >
                <Map className="h-4 w-4" />
                {translations.mapView}
              </button>
            </div>
          </div>

          <ExploreFilters
            language={exploreLanguage}
            translations={translations}
            countries={countries}
            filters={filters}
            onChange={(nextFilters) => {
              setFilters(nextFilters);
              setVisibleCount(6);
            }}
          />

          <div className="mb-6 mt-9 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              <span className="font-bold text-[#002358]">
                {filteredDestinations.length}
              </span>{" "}
              {translations.destinationFound}
            </p>

            <button
              type="button"
              onClick={resetExplore}
              className="text-sm font-semibold text-[#04439A] transition hover:text-[#002358]"
            >
              {translations.clearFilters}
            </button>
          </div>

          {loading ? <div className="rounded-2xl bg-slate-50 p-12 text-center text-sm text-slate-500">Loading published destinations…</div> : loadError ? <div role="alert" className="rounded-2xl bg-red-50 p-6 text-sm text-red-700">{loadError}</div> : view === "grid" ? (
            <ExploreGrid
              destinations={visibleDestinations}
              language={exploreLanguage}
              translations={translations}
              onExplore={(destination) =>
                openDestination(destination.slug)
              }
            />
          ) : (
            <ExploreMap
              destinations={filteredDestinations}
              language={exploreLanguage}
              translations={translations}
              onSelect={(destination) =>
                openDestination(destination.slug)
              }
            />
          )}

          {view === "grid" && filteredDestinations.length > 6 && (
            <div className="mt-12 flex justify-center">
              {visibleCount < filteredDestinations.length ? (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((count) =>
                      Math.min(count + 6, filteredDestinations.length),
                    )
                  }
                  className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#04439A] px-7 text-sm font-semibold text-white transition hover:bg-[#002358]"
                >
                  {translations.loadMore}
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setVisibleCount(6);
                    window.scrollTo({ top: 700, behavior: "smooth" });
                  }}
                  className="inline-flex min-h-12 items-center rounded-xl border border-slate-200 px-7 text-sm font-semibold text-[#04439A] transition hover:bg-slate-50"
                >
                  {translations.showLess}
                </button>
              )}
            </div>
          )}
        </section>

        {/* Visa spotlight */}
        <section className="bg-[#f1f6fc] px-5 py-20 sm:px-8">
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1fr_0.8fr]">
            <div dir={language === "en" ? "ltr" : "rtl"}>
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 text-xs font-bold tracking-wider text-[#04439A]">
                <Compass className="h-4 w-4" />
                {translations.visaBadge}
              </span>

              <h2 className="mt-6 text-3xl font-bold leading-tight text-[#002358] sm:text-5xl">
                {translations.visaTitle}{" "}
                <span className="text-[#04439A]">
                  {translations.visaAccent}
                </span>
              </h2>

              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
                {translations.visaDescription}
              </p>

              <p className="mt-4 max-w-2xl text-xs leading-6 text-slate-500">
                {translations.visaDisclaimer}
              </p>

              <Link
                href="/visa-info"
                className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#04439A] px-6 text-sm font-semibold text-white transition hover:bg-[#002358]"
              >
                {translations.visaExplore}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {easyVisaDestinations.slice(0, 4).map((destination) => (
                <button
                  key={destination.id}
                  type="button"
                  onClick={() => openDestination(destination.slug)}
                  className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-slate-200 text-left"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-110"
                    style={{
                      backgroundImage: `url('${destination.image}')`,
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#00142f]/90 via-transparent to-transparent" />
                  <span className="absolute bottom-4 left-4 right-4 text-base font-bold text-white">
                    {destination.content[exploreLanguage].name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Custom trip CTA */}
        <section className="relative overflow-hidden bg-[#002358] px-5 py-20 sm:px-8">
          <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />

          <div
            dir={language === "en" ? "ltr" : "rtl"}
            className="relative mx-auto max-w-4xl text-center"
          >
            <span className="text-xs font-bold tracking-[0.2em] text-[#9cc9ff]">
              {translations.customBadge}
            </span>

            <h2 className="mt-5 text-3xl font-bold leading-tight text-white sm:text-5xl">
              {translations.customTitle}{" "}
              <span className="text-[#9cc9ff]">
                {translations.customAccent}
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-white/75">
              {translations.customDescription}
            </p>

            <Link
              href="/plan-my-trip"
              className="mt-8 inline-flex min-h-13 items-center gap-3 rounded-xl bg-white px-7 text-sm font-bold text-[#002358] transition hover:bg-[#dcecff]"
            >
              {translations.customButton}
              <ArrowRight className="h-4 w-4" />
            </Link>

            <p className="mt-5 text-xs text-white/50">
              {translations.customNote}
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
