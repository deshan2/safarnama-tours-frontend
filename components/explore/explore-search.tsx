"use client";

import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import type {
  ExploreLanguage,
  ExploreTranslation,
} from "./explore-translations";

type ExploreSearchProps = {
  language: ExploreLanguage;
  translations: ExploreTranslation;
  onSearch: (query: string) => void;
};

export function ExploreSearch({
  language,
  translations,
  onSearch,
}: ExploreSearchProps) {
  const [query, setQuery] = useState("");

  const isRTL = language === "ur" || language === "ar";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(query.trim());
  }

  return (
    <form
      onSubmit={handleSubmit}
      dir={isRTL ? "rtl" : "ltr"}
      className="flex w-full flex-col gap-3 rounded-2xl border border-white/15 bg-white p-2 shadow-xl shadow-slate-950/10 sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
        <Search
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-slate-400"
        />

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={translations.searchPlaceholder}
          aria-label={translations.searchPlaceholder}
          className="h-12 w-full min-w-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 sm:text-base"
        />
      </div>

      <button
        type="submit"
        className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#04439A] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#002358] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#04439A] focus-visible:ring-offset-2"
      >
        <Search aria-hidden="true" className="h-4 w-4" />
        {translations.searchButton}
      </button>
    </form>
  );
}
