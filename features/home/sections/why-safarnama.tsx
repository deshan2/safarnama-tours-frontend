"use client";

import type { HomeCopy } from "@/features/home/data/home-content";

type Props = { copy: HomeCopy };
export function WhySafarnamaSection({ copy }:Props){ return (
<section data-reveal className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 lg:px-20">
        <div className="grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
          <div>
            <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">{copy.whyEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight text-[#002358] md:text-5xl">{copy.whyTitle}</h2>
            <p className="mt-5 text-base leading-8 text-[#576277]">{copy.whyDescription}</p>
          </div>

          <div className="grid gap-7 sm:grid-cols-2">
            {copy.benefits.map(([title, description], index) => (
              <article key={title} className="border-t border-[#DCE5EE] pt-5">
                <span className="text-2xl" aria-hidden="true">
                  {["✓", "◈", "✈", "◷", "⌖", "＋"][index]}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-[#002358]">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#576277]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
); }
