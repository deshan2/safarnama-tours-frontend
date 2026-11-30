"use client";

import type { HomeCopy } from "@/features/home/data/home-content";
import Link from "next/link";
import { imageUrl } from "@/features/home/data/home-content";

type Props = { copy: HomeCopy; countdown:number[] };
export function SeasonalOffersSection({ copy, countdown }:Props){ return (
<section data-reveal className="relative overflow-hidden bg-[#578398] px-6 py-24 text-white md:px-12">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `url("${imageUrl("photo-1470770841072-f978cf4d019e", 1600)}")`, backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="relative mx-auto max-w-[1280px]">
          <p className="text-xs font-bold tracking-[.3em] text-white/80">{copy.seasonalEyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold md:text-5xl">{copy.seasonalTitle}</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/85">{copy.seasonalDescription}</p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {copy.offers.map(([title, description, slug], index) => (
              <article key={slug} className="rounded-2xl border border-white/25 bg-[#002358]/35 p-6 backdrop-blur-sm">
                <span className="text-3xl" aria-hidden="true">{["☾", "☀", "❄"][index]}</span>
                <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                <p className="mt-3 min-h-14 text-sm leading-7 text-white/75">{description}</p>
                <Link href={`/tours?season=${slug}`} className="mt-5 inline-flex rounded-full bg-white px-5 py-3 text-sm font-bold text-[#002358] hover:bg-[#D5C879]">
                  {copy.viewOffer} ↗
                </Link>
              </article>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-white/30 bg-[#002358]/30 p-6 backdrop-blur-sm">
            <p className="text-center text-xs font-bold tracking-[.2em]">{copy.offerEnds}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-8 text-center">
              {countdown.map((value, index) => (
                <div key={index}>
                  <p className="text-3xl font-semibold tabular-nums md:text-4xl">{String(value).padStart(2, "0")}</p>
                  <p className="mt-1 text-xs text-white/75">{[copy.days, copy.hours, copy.minutes, copy.seconds][index]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
); }
