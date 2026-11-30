"use client";

import type { Language } from "@/context/language-context";
import type { HomeCopy, HomeMetric } from "@/features/home/data/home-content";

type Props = { copy: HomeCopy; language: Language; animatedMetrics: number[]; metrics: readonly HomeMetric[] };
export function CompanyMetricsSection({ copy, language, animatedMetrics, metrics }:Props){ return (
<section data-reveal className="bg-[#002358] py-20 text-white">
        <div className="mx-auto max-w-[1280px] px-6 md:px-12">
          <div className="text-center">
            <p className="text-xs font-bold tracking-[.3em] text-[#D5C879]">{copy.metricsEyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">{copy.metricsTitle}</h2>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-8 text-center md:grid-cols-4">
            {metrics.map((item, index) => (
              <div key={item.labelIndex}>
                <p className="text-4xl font-light tracking-tight text-[#D5C879] md:text-5xl">
                  {animatedMetrics[index].toLocaleString(language === "en" ? "en" : language === "ur" ? "ur-PK" : "ar")}+
                </p>
                <p className="mt-3 text-sm text-white/75">{copy.metrics[index]}</p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-white/50">{copy.metricsDisclaimer}</p>
        </div>
      </section>
); }
