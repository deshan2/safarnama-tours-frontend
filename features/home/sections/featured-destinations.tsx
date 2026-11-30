"use client";

import type { Language } from "@/context/language-context";
import type { HomeCopy } from "@/features/home/data/home-content";
import Link from "next/link";
import { imageUrl, destinations } from "@/features/home/data/home-content";

type Props = { copy: HomeCopy; language: Language; formatCurrency: (amount:number)=>string };
export function FeaturedDestinationsSection({ copy, language, formatCurrency }:Props){ return (
<section data-reveal className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 lg:px-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">{copy.featuredEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold text-[#002358] md:text-5xl">{copy.featuredTitle}</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#576277] md:text-base">{copy.featuredDescription}</p>
          </div>
          <Link href="/explore" className="text-sm font-bold text-[#04439A] hover:underline">
            {copy.discover} ↗
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((item) => (
            <Link
              href={`/destinations/${item.slug}`}
              key={item.slug}
              className="group relative min-h-[350px] overflow-hidden rounded-2xl bg-[#002358]"
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url("${imageUrl(item.image, 900)}")` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#00152f]/95 via-[#00152f]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                <p className="text-xs text-white/75">{language === "ur" ? item.countryUr : language === "ar" ? item.countryAr : item.country}</p>
                <h3 className="mt-2 text-2xl font-semibold">{language === "ur" ? item.nameUr : language === "ar" ? item.nameAr : item.name}</h3>
                <p className="mt-3 text-sm font-semibold text-[#D5C879]">
                  {copy.from} {formatCurrency(Number(item.price.replace(/,/g, "")))}
                </p>
                <span className="mt-4 inline-flex text-sm font-semibold">
                  {copy.discover} ↗
                </span>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-xs text-[#8BA6C0]">{copy.preview} · {copy.price}</p>
      </section>
); }
