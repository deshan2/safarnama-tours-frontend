"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function GuideDetail(){const t=useCopy();const {language}=useLanguage();const params=useParams<{slug:string}>();const idx=Math.max(0,(Number(params.slug)||1)-1)%guides.length;const g=guides[idx];const role=localizedField(g,"role",language);return <Shell><Hero title={g.name} subtitle={role} image={g.image}/><section className="container grid gap-10 py-14 md:grid-cols-[.7fr_1.3fr]"><img src={photo(g.image,900)} alt={g.name} className="aspect-[4/5] w-full rounded-3xl object-cover"/><div><SectionTitle eyebrow={t("credentialsLabel")} title={g.name} description={t("guideBiography")}/><div className="grid grid-cols-2 gap-4"><div className="rounded-xl bg-[#EAF1F8] p-4"><p className="text-xs text-[#576277]">{t("experience")}</p><strong className="text-xl text-[#002358]">{g.years} {t("years")}</strong></div><div className="rounded-xl bg-[#EAF1F8] p-4"><p className="text-xs text-[#576277]">{t("rating")}</p><strong className="text-xl text-[#002358]">★ {g.rating}/5</strong></div></div><p className="mt-6 text-sm text-[#576277]">{t("languages")}: {g.languages}</p><div className="mt-8"><ButtonLink href="/contact">{t("guideRequest")}</ButtonLink></div></div></section></Shell>}
