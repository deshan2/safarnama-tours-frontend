"use client";

import type { Language } from "@/context/language-context";
import type { HomeCopy, HomePackage } from "@/features/home/data/home-content";
import Link from "next/link";
import { imageUrl } from "@/features/home/data/home-content";

type Props = { copy: HomeCopy; language: Language; activeCategory: string; setActiveCategory:(value:string)=>void; filteredPackages: HomePackage[]; formatCurrency:(amount:number)=>string };
export function PopularPackagesSection({ copy, language, activeCategory, setActiveCategory, filteredPackages, formatCurrency }:Props){ return (
<section data-reveal className="bg-[#EAF1F8] py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-20">
          <div className="text-center">
            <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">{copy.packagesEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold text-[#002358] md:text-5xl">{copy.packagesTitle}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#576277]">{copy.packagesDescription}</p>
          </div>

          <div className="mt-9 flex flex-wrap justify-center gap-2">
            {copy.tabs.map((label, index) => {
              const category = ["International", "Domestic", "Honeymoon", "Family", "Group"][index];
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                    activeCategory === category
                      ? "bg-[#002358] text-white"
                      : "border border-[#CBD7E3] bg-white text-[#576277] hover:border-[#04439A]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {filteredPackages.length > 0 ? (
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filteredPackages.map((item) => (
                <article key={item.slug} className="group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                  <Link href={`/tours/${item.slug}`}>
                    <div className="relative h-56 overflow-hidden">
                      <div className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-110" style={{ backgroundImage: `url("${imageUrl(item.image, 700)}")` }} />
                      <span className="absolute top-4 start-4 rounded-full bg-[#D5C879] px-3 py-1.5 text-[10px] font-bold text-[#002358]">
                        {language === "ur" ? item.badgeUr : language === "ar" ? item.badgeAr : item.badge}
                      </span>
                      <span className="absolute bottom-4 end-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#002358]">
                        ★ {item.rating}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="min-h-12 text-lg font-semibold text-[#002358]">{language === "ur" ? item.nameUr : language === "ar" ? item.nameAr : item.name}</h3>
                      <p className="mt-3 text-xs text-[#576277]">{copy.duration}: {language === "ur" ? item.daysUr : language === "ar" ? item.daysAr : item.days}</p>
                      <div className="mt-4 border-t border-[#EAF1F8] pt-4">
                        <p className="text-[10px] uppercase tracking-wider text-[#8BA6C0]">{copy.price}</p>
                        <p className="mt-1 text-lg font-bold text-[#04439A]">{formatCurrency(Number(item.price.replace(/,/g, "")))}</p>
                      </div>
                      <span className="mt-4 inline-flex text-sm font-bold text-[#04439A]">{copy.explorePackage} ↗</span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-9 rounded-2xl border border-dashed border-[#CBD7E3] bg-white p-12 text-center text-sm text-[#576277]">
              {copy.empty}
            </div>
          )}

          <p className="mt-5 text-center text-xs text-[#8BA6C0]">
            {copy.preview} · {copy.rating} · {copy.price}
          </p>

          <div className="mt-10 text-center">
            <Link href="/tours" className="inline-flex rounded-full bg-[#002358] px-8 py-4 text-sm font-bold text-white hover:bg-[#04439A]">
              {copy.allPackages} ↗
            </Link>
          </div>
        </div>
      </section>
); }
