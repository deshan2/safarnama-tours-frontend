"use client";

import dynamic from "next/dynamic";
import type { Destination } from "@/types/destination";
import type {
  ExploreLanguage,
  ExploreTranslation,
} from "./explore-translations";

type ExploreMapProps = {
  destinations: Destination[];
  language: ExploreLanguage;
  translations: ExploreTranslation;
  onSelect: (destination: Destination) => void;
};

const ExploreLeafletMap = dynamic(
  () =>
    import("./explore-leaflet-map").then(
      (module) => module.ExploreLeafletMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[440px] items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 sm:h-[560px]">
        <p className="text-sm font-medium text-slate-500">
          Loading world map...
        </p>
      </div>
    ),
  },
);

export function ExploreMap({
  destinations,
  language,
  translations,
  onSelect,
}: ExploreMapProps) {
  const isRTL = language === "ur" || language === "ar";

  if (destinations.length === 0) {
    return (
      <div
        dir={isRTL ? "rtl" : "ltr"}
        className="flex min-h-72 items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center"
      >
        <p className="text-sm text-slate-500">
          {translations.noResults}
        </p>
      </div>
    );
  }

  return (
    <ExploreLeafletMap
      destinations={destinations}
      language={language}
      translations={translations}
      onSelect={onSelect}
    />
  );
}
