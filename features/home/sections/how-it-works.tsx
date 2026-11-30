"use client";

import type { HomeCopy } from "@/features/home/data/home-content";

type Props = { copy: HomeCopy };
export function HowItWorksSection({ copy }:Props){ return (
<section data-reveal className="bg-[#002358] py-24 text-white">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-20">
          <div className="text-center">
            <p className="text-xs font-bold tracking-[.3em] text-[#D5C879]">{copy.howEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-5xl">{copy.howTitle}</h2>
            <p className="mt-4 text-sm text-white/65">{copy.howDescription}</p>
          </div>

          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {copy.steps.map(([title, description], index) => (
              <article key={title} className="border-t border-white/25 pt-6">
                <span className="text-4xl font-light text-[#B6AA4E]">0{index + 1}</span>
                <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/65">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
); }
