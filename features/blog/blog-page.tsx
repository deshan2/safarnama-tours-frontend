"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function BlogPage(){const t=useCopy();const {language}=useLanguage();const [category,setCategory]=useState("All");const [query,setQuery]=useState("");const cats=["All",...Array.from(new Set(articles.map(a=>localizedField(a,"category",language))))];const filtered=articles.filter(a=>(category==="All"||localizedField(a,"category",language)===category)&&localizedField(a,"title",language).toLowerCase().includes(query.toLowerCase()));return <Shell><PageIntro title={t("blog")} subtitle={t("blogIntro")} image="photo-1470770841072-f978cf4d019e"/><section className="container py-14"><div className="grid gap-4 md:grid-cols-[1fr_auto]"><label className="flex items-center gap-3 rounded-xl border border-[#D7E1EC] px-4"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("searchFaq")} className="h-12 w-full outline-none"/></label><div className="flex flex-wrap gap-2">{cats.map(c=><button key={c} onClick={()=>setCategory(c)} className={`rounded-full px-4 py-2 text-xs font-bold ${category===c?"bg-[#002358] text-white":"bg-[#EAF1F8] text-[#002358]"}`}>{c}</button>)}</div></div><div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filtered.map(a=><ImageCard key={a.slug} image={a.image} title={localizedField(a,"title",language)} meta={`${localizedField(a,"category",language)} · ${a.date} · ${a.read} ${t("minutes")}`} href={`/blog/${a.slug}`} badge={a===articles[0]?t("featured"):undefined}/>)}</div></section></Shell>}
