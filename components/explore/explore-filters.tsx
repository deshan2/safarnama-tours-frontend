"use client";

import { useCurrency } from "@/hooks/use-currency";

import type {
  ExploreRegion,
  ExploreSeason,
  ExploreTripType,
} from "@/types/destination";
import type {
  ExploreLanguage,
  ExploreTranslation,
} from "./explore-translations";

export type ExploreBudget =
  | "all"
  | "low"
  | "mid"
  | "high"
  | "luxury";

export type ExploreFilterValues = {
  region: ExploreRegion | "all";
  country: string;
  tripType: ExploreTripType | "all";
  season: ExploreSeason | "all";
  budget: ExploreBudget;
};

type ExploreFiltersProps = {
  language: ExploreLanguage;
  translations: ExploreTranslation;
  countries: string[];
  filters: ExploreFilterValues;
  onChange: (filters: ExploreFilterValues) => void;
};

export function ExploreFilters({
  language,
  translations,
  countries,
  filters,
  onChange,
}: ExploreFiltersProps) {
  const isRTL = language === "ur" || language === "ar";
  const { formatCurrency } = useCurrency();

  const selectClassName =
    "h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-[#04439A] focus:ring-2 focus:ring-[#04439A]/10";

  function updateFilter<K extends keyof ExploreFilterValues>(
    key: K,
    value: ExploreFilterValues[K],
  ) {
    onChange({
      ...filters,
      [key]: value,
    });
  }

  function resetFilters() {
    onChange({
      region: "all",
      country: "all",
      tripType: "all",
      season: "all",
      budget: "all",
    });
  }

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={translations.filters}
      className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-[#002358]">
          {translations.filters}
        </h2>

        <button
          type="button"
          onClick={resetFilters}
          className="text-sm font-semibold text-[#04439A] transition hover:text-[#002358] focus-visible:outline-none focus-visible:underline"
        >
          {translations.clearFilters}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="min-w-0">
          <label
            htmlFor="explore-region"
            className="mb-2 block text-sm font-medium text-slate-600"
          >
            {translations.region}
          </label>

          <select
            id="explore-region"
            value={filters.region}
            onChange={(event) =>
              updateFilter(
                "region",
                event.target.value as ExploreFilterValues["region"],
              )
            }
            className={selectClassName}
          >
            <option value="all">{translations.allRegions}</option>
            <option value="asia">{translations.asia}</option>
            <option value="europe">{translations.europe}</option>
            <option value="middleEast">{translations.middleEast}</option>
            <option value="africa">{translations.africa}</option>
            <option value="americas">{translations.americas}</option>
          </select>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="explore-country"
            className="mb-2 block text-sm font-medium text-slate-600"
          >
            {translations.country}
          </label>

          <select
            id="explore-country"
            value={filters.country}
            onChange={(event) => updateFilter("country", event.target.value)}
            className={selectClassName}
          >
            <option value="all">{translations.allCountries}</option>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="explore-trip-type"
            className="mb-2 block text-sm font-medium text-slate-600"
          >
            {translations.tripType}
          </label>

          <select
            id="explore-trip-type"
            value={filters.tripType}
            onChange={(event) =>
              updateFilter(
                "tripType",
                event.target.value as ExploreFilterValues["tripType"],
              )
            }
            className={selectClassName}
          >
            <option value="all">{translations.allTripTypes}</option>
            <option value="beach">{translations.beach}</option>
            <option value="adventure">{translations.adventure}</option>
            <option value="cultural">{translations.cultural}</option>
            <option value="honeymoon">{translations.honeymoon}</option>
            <option value="family">{translations.family}</option>
          </select>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="explore-season"
            className="mb-2 block text-sm font-medium text-slate-600"
          >
            {translations.season}
          </label>

          <select
            id="explore-season"
            value={filters.season}
            onChange={(event) =>
              updateFilter(
                "season",
                event.target.value as ExploreFilterValues["season"],
              )
            }
            className={selectClassName}
          >
            <option value="all">{translations.allSeasons}</option>
            <option value="winter">{translations.winter}</option>
            <option value="spring">{translations.spring}</option>
            <option value="summer">{translations.summer}</option>
            <option value="autumn">{translations.autumn}</option>
          </select>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="explore-budget"
            className="mb-2 block text-sm font-medium text-slate-600"
          >
            {translations.budget}
          </label>

          <select
            id="explore-budget"
            value={filters.budget}
            onChange={(event) =>
              updateFilter(
                "budget",
                event.target.value as ExploreFilterValues["budget"],
              )
            }
            className={selectClassName}
          >
            <option value="all">{translations.allBudgets}</option>
            <option value="low">{translations.budgetLow} (&lt; {formatCurrency(150000)})</option>
            <option value="mid">{translations.budgetMid} ({formatCurrency(150000)} – {formatCurrency(300000)})</option>
            <option value="high">{translations.budgetHigh} ({formatCurrency(300000)} – {formatCurrency(500000)})</option>
            <option value="luxury">{translations.budgetLuxury} (&gt; {formatCurrency(500000)})</option>
          </select>
        </div>
      </div>
    </section>
  );
}
