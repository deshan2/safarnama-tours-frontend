"use client";

import type { Language } from "@/context/language-context";
import type { HomeCopy, HomeGuide } from "@/features/home/data/home-content";
import Link from "next/link";
import { imageUrl } from "@/features/home/data/home-content";

type Props = { copy: HomeCopy; language:Language; visibleGuides:HomeGuide[]; previousGuide:()=>void; nextGuide:()=>void };
export function GuidesPreviewSection({ copy, language, visibleGuides, previousGuide, nextGuide }:Props){ return (
<section data-reveal className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 lg:px-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">{copy.guidesEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold text-[#002358] md:text-5xl">{copy.guidesTitle}</h2>
            <p className="mt-3 text-sm text-[#576277]">{copy.guidesDescription}</p>
          </div>

          <div className="flex gap-2">
            <button type="button" aria-label={copy.previous} onClick={previousGuide} className="h-11 w-11 rounded-full border border-[#CBD7E3] text-[#002358] hover:bg-[#EAF1F8]">←</button>
            <button type="button" aria-label={copy.next} onClick={nextGuide} className="h-11 w-11 rounded-full border border-[#CBD7E3] text-[#002358] hover:bg-[#EAF1F8]">→</button>
          </div>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleGuides.map((guide) => (
            <article key={guide.name} className="overflow-hidden rounded-2xl border border-[#E0E8F0] bg-white">
              <div className="h-72 overflow-hidden bg-[#EAF1F8]">
                <div className="h-full w-full bg-cover bg-center transition duration-700 hover:scale-105" style={{ backgroundImage: `url("${imageUrl(guide.image, 700)}")` }} />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-bold text-[#B6AA4E]">★ {guide.rating}</p>
                  <span className="text-[10px] text-[#8BA6C0]">{copy.guideRating}</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-[#002358]">{guide.name}</h3>
                <p className="mt-1 text-sm text-[#576277]">{guide.region}</p>
                <p className="mt-4 text-xs font-bold text-[#04439A]">{copy.guideSpecialty}: {language === "ur" ? guide.specialtyUr : language === "ar" ? guide.specialtyAr : guide.specialty}</p>
                <p className="mt-2 text-xs leading-6 text-[#576277]">{copy.languages}: {guide.languages}</p>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-4 text-xs text-[#8BA6C0]">{copy.preview}</p>
        <div className="mt-8 text-center">
          <Link href="/guides" className="text-sm font-bold text-[#04439A] hover:underline">{copy.discoverGuides} ↗</Link>
        </div>
      </section>
); }
