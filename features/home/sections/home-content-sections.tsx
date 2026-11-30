"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/context/language-context";
import { useCurrency } from "@/hooks/use-currency";
import { translations, packages, guides, stories, metrics, type HomeCopy } from "@/features/home/data/home-content";
import { FeaturedDestinationsSection } from "@/features/home/sections/featured-destinations";
import { PopularPackagesSection } from "@/features/home/sections/popular-packages";
import { WhySafarnamaSection } from "@/features/home/sections/why-safarnama";
import { HowItWorksSection } from "@/features/home/sections/how-it-works";
import { SeasonalOffersSection } from "@/features/home/sections/seasonal-offers";
import { GuidesPreviewSection } from "@/features/home/sections/guides-preview";
import { TravellerStoriesSection } from "@/features/home/sections/traveller-stories";
import { CompanyMetricsSection } from "@/features/home/sections/company-metrics";

export function HomeContentSections() {
  const { language } = useLanguage();
  const { formatCurrency } = useCurrency();
  const copy = translations[language] as HomeCopy;

  const [activeCategory, setActiveCategory] = useState("Domestic");
  const [guideStart, setGuideStart] = useState(0);
  const [storyIndex, setStoryIndex] = useState(0);
  const [countdown, setCountdown] = useState([0, 0, 0, 0]);
  const [animatedMetrics, setAnimatedMetrics] = useState([0, 0, 0, 0]);

  const isRtl = language !== "en";
  const filteredPackages = packages.filter((item) => item.category === activeCategory);
  const visibleGuides = Array.from({ length: 3 }, (_, index) => guides[(guideStart + index) % guides.length]);

  useEffect(() => {
    const update = () => {
      const target = new Date("2026-12-31T23:59:59+05:00").getTime();
      const remaining = Math.max(0, target - Date.now());
      setCountdown([
        Math.floor(remaining / 86400000),
        Math.floor((remaining / 3600000) % 24),
        Math.floor((remaining / 60000) % 60),
        Math.floor((remaining / 1000) % 60),
      ]);
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const start = window.setTimeout(() => setAnimatedMetrics(metrics.map((item) => item.value)), 150);
    return () => window.clearTimeout(start);
  }, []);

  const previousGuide = () => setGuideStart((current) => (current + guides.length - 1) % guides.length);
  const nextGuide = () => setGuideStart((current) => (current + 1) % guides.length);
  const previousStory = () => setStoryIndex((current) => (current + stories.length - 1) % stories.length);
  const nextStory = () => setStoryIndex((current) => (current + 1) % stories.length);

  return (
    <div dir={isRtl ? "rtl" : "ltr"}>
      <FeaturedDestinationsSection copy={copy} language={language} formatCurrency={formatCurrency}/>
      <PopularPackagesSection copy={copy} language={language} activeCategory={activeCategory} setActiveCategory={setActiveCategory} filteredPackages={filteredPackages} formatCurrency={formatCurrency}/>
      <WhySafarnamaSection copy={copy}/>
      <HowItWorksSection copy={copy}/>
      <SeasonalOffersSection copy={copy} countdown={countdown}/>
      <GuidesPreviewSection copy={copy} language={language} visibleGuides={visibleGuides} previousGuide={previousGuide} nextGuide={nextGuide}/>
      <TravellerStoriesSection copy={copy} language={language} stories={stories} storyIndex={storyIndex} previousStory={previousStory} nextStory={nextStory}/>
      <CompanyMetricsSection copy={copy} language={language} animatedMetrics={animatedMetrics} metrics={metrics}/>
    </div>
  );
}
