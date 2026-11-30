"use client";

import Image from "next/image";
import { ArrowUpRight, MapPin, Sparkles } from "lucide-react";
import type { Destination } from "@/types/destination";
import { useCurrency } from "@/hooks/use-currency";
import type {
  ExploreLanguage,
  ExploreTranslation,
} from "./explore-translations";

type ExploreGridProps = {
  destinations: Destination[];
  language: ExploreLanguage;
  translations: ExploreTranslation;
  onExplore: (destination: Destination) => void;
};

export function ExploreGrid({
  destinations,
  language,
  translations,
  onExplore,
}: ExploreGridProps) {
  const isRTL = language === "ur" || language === "ar";
  const { formatCurrency } = useCurrency();

  if (destinations.length === 0) {
    return (
      <div
        dir={isRTL ? "rtl" : "ltr"}
        className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 text-center"
      >
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-[#04439A]">
          <MapPin className="h-6 w-6" />
        </div>

        <h3 className="text-lg font-semibold text-[#002358]">
          {translations.noResults}
        </h3>

        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
          {translations.noResultsDescription}
        </p>
      </div>
    );
  }

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
    >
      {destinations.map((destination) => {
        const content = destination.content[language];

        return (
          <article
            key={destination.id}
            className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
              <Image
                src={destination.image}
                alt={destination.imageAlt[language]}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-slate-950/10" />

              {destination.featured && (
                <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#04439A] shadow-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  Featured
                </div>
              )}

              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wider text-white/80">
                    {content.country}
                  </p>

                  <h3 className="text-2xl font-bold text-white drop-shadow-sm">
                    {content.name}
                  </h3>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition group-hover:bg-white group-hover:text-[#04439A]">
                  <ArrowUpRight className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <p className="text-sm font-semibold text-[#04439A]">
                {content.tagline}
              </p>

              <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                {content.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {destination.tripTypes.slice(0, 3).map((tripType) => (
                  <span
                    key={tripType}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600"
                  >
                    {translations[tripType]}
                  </span>
                ))}
              </div>

              <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-5 mt-5">
                <div>
                  <p className="text-xs text-slate-400">
                    {translations.startingFrom}
                  </p>

                  <p className="mt-1 text-lg font-bold text-[#002358]">
                    {formatCurrency(destination.priceFromPKR)}
                  </p>

                  <p className="text-xs text-slate-400">
                    {translations.perPerson}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onExplore(destination)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#04439A] px-4 text-sm font-semibold text-white transition hover:bg-[#002358] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#04439A] focus-visible:ring-offset-2"
                >
                  {translations.viewDetails}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
