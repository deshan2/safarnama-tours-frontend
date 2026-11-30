"use client";

import type { Language } from "@/context/language-context";
import type { HomeCopy, HomeStory } from "@/features/home/data/home-content";
import Link from "next/link";
import { imageUrl } from "@/features/home/data/home-content";

type Props = { copy: HomeCopy; language: Language; stories: readonly HomeStory[]; storyIndex: number; previousStory: () => void; nextStory: () => void };
export function TravellerStoriesSection({ copy, language, stories, storyIndex, previousStory, nextStory }:Props){ return (
<section data-reveal className="bg-[#EAF1F8] py-24">
        <div className="mx-auto max-w-[1000px] px-6 text-center">
          <p className="text-xs font-bold tracking-[.3em] text-[#B6AA4E]">{copy.storiesEyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold text-[#002358] md:text-5xl">{copy.storiesTitle}</h2>
          <p className="mt-4 text-sm text-[#576277]">{copy.storiesDescription}</p>

          <div className="mt-10 rounded-3xl bg-white px-7 py-10 shadow-sm md:px-16">
            <div className="flex flex-wrap items-center justify-center gap-5">
              <div className="h-20 w-20 overflow-hidden rounded-full bg-[#EAF1F8]">
                <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url("${imageUrl(stories[storyIndex].image, 250)}")` }} />
              </div>
              <div className="text-start">
                <h3 className="text-lg font-semibold text-[#002358]">{stories[storyIndex].name}</h3>
                <p className="mt-1 text-xs text-[#576277]">{copy.tripTaken}: {language === "ur" ? stories[storyIndex].tripUr : language === "ar" ? stories[storyIndex].tripAr : stories[storyIndex].trip}</p>
                <p className="mt-1 text-sm tracking-widest text-[#B6AA4E]">★★★★★ <span className="text-xs tracking-normal text-[#576277]">{stories[storyIndex].rating}/5</span></p>
              </div>
            </div>

            <p className="mx-auto mt-8 max-w-2xl text-xl leading-9 text-[#002358] md:text-2xl">
              “{language === "ur" ? stories[storyIndex].quoteUr : language === "ar" ? stories[storyIndex].quoteAr : stories[storyIndex].quote}”
            </p>

            <div className="mt-8 flex justify-center gap-5">
              <button type="button" aria-label={copy.previousStory} onClick={previousStory} className="h-10 w-10 rounded-full border border-[#CBD7E3] text-[#002358]">←</button>
              <span className="self-center text-xs text-[#576277]">{storyIndex + 1} / {stories.length}</span>
              <button type="button" aria-label={copy.nextStory} onClick={nextStory} className="h-10 w-10 rounded-full border border-[#CBD7E3] text-[#002358]">→</button>
            </div>
          </div>

          <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-3 rounded-full bg-white px-6 py-3 shadow-sm">
            <span className="text-2xl font-bold text-[#002358]">4.9/5</span>
            <span className="text-sm text-[#B6AA4E]">★★★★★</span>
            <span className="text-xs text-[#576277]">{copy.averageScore}</span>
          </div>

          <p className="mx-auto mt-5 max-w-2xl text-xs leading-6 text-[#8BA6C0]">{copy.storyDisclaimer}</p>
          <Link href="/reviews" className="mt-5 inline-flex text-sm font-bold text-[#04439A] hover:underline">{copy.storiesTitle} ↗</Link>
        </div>
      </section>
); }
