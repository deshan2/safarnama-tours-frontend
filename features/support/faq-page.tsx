"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function FAQPage(){const t=useCopy();const {language}=useLanguage();const [query,setQuery]=useState("");const [open,setOpen]=useState(0);const filtered=faqItems[language].filter(x=>`${x[0]} ${x[1]}`.toLowerCase().includes(query.toLowerCase()));return <Shell><PageIntro title={t("faqs")} subtitle={t("faqIntro")} image="photo-1470770841072-f978cf4d019e"/><section className="container max-w-4xl py-14"><label className="mb-8 flex items-center gap-3 rounded-xl border border-[#D7E1EC] px-4"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("searchFaq")} className="h-12 w-full outline-none"/></label><div className="space-y-3">{filtered.map(([q,a],i)=><details key={q} open={open===i} onClick={e=>{e.preventDefault();setOpen(open===i?-1:i);}} className="group rounded-2xl border border-[#D7E1EC] p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 font-bold text-[#002358]"><span>{q}</span><Plus size={18} className="shrink-0 transition group-open:rotate-45"/></summary><p className="mt-4 text-sm leading-8 text-[#576277]">{a}</p></details>)}</div></section></Shell>}
