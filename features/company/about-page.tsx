"use client";

import { CustomCTA } from "@/features/shared/custom-cta";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function AboutPage(){const t=useCopy();const {language}=useLanguage();return <Shell><PageIntro title={t("about")} subtitle={t("aboutIntro")} image="photo-1464822759023-fed622ff2c3b"/><section className="container grid gap-12 py-16 md:grid-cols-2 md:items-center"><img src={photo("photo-1470770841072-f978cf4d019e",1200)} alt="Mountain landscape" className="aspect-[4/3] w-full rounded-3xl object-cover"/><div><SectionTitle eyebrow="SAFARNAMA TOURS" title={t("story")} description={t("aboutStoryText")}/><p className="border-l-4 border-[#B6AA4E] pl-5 text-xl font-semibold italic text-[#002358]">“{t("aboutQuote")}”</p></div></section><section className="section-tint py-16"><div className="container"><SectionTitle title={`${t("mission")}, ${t("vision")} & ${t("values")}`} center/><div className="grid gap-5 md:grid-cols-3">{[[t("mission"),t("missionText")],[t("vision"),t("visionText")],[t("values"),t("valuesText")]].map(([h,d])=><div key={h} className="rounded-2xl bg-white p-7 shadow-sm"><h3 className="text-xl text-[#002358]">{h}</h3><p className="mt-4 text-sm leading-7 text-[#576277]">{d}</p></div>)}</div></div></section><section className="container py-16"><SectionTitle title={t("milestones")}/><div className="grid gap-5 md:grid-cols-4">{milestones[language].map(([y,d])=><div key={y} className="border-l-2 border-[#B6AA4E] pl-5"><p className="text-2xl font-bold text-[#0D5DA7]">{y}</p><p className="mt-2 text-sm text-[#576277]">{d}</p></div>)}</div></section><CustomCTA/></Shell>}
