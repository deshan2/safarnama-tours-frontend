"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function ReviewsPage(){const t=useCopy();const {language}=useLanguage();const [rating,setRating]=useState("All");const reviews=sampleReviews[language];return <Shell><PageIntro title={t("reviews")} subtitle={t("reviewsIntro")} image="photo-1529156069898-49953e39b3ac"/><section className="container py-14"><div className="mb-10 rounded-3xl bg-[#002358] p-8 text-white"><p className="text-sm text-white/65">{t("average")}</p><p className="mt-2 text-5xl font-bold">4.9 <span className="text-2xl text-[#B6AA4E]">★★★★★</span></p><p className="mt-2 text-sm text-white/60">Illustrative sample reviews for the frontend demo</p></div><div className="mb-7 flex flex-wrap gap-2">{["All","5","4"].map(x=><button key={x} onClick={()=>setRating(x)} className={`rounded-full px-4 py-2 text-sm ${rating===x?"bg-[#002358] text-white":"bg-[#EAF1F8] text-[#002358]"}`}>{x==="All"?t("all"):x+" ★"}</button>)}</div><div className="grid gap-5 md:grid-cols-2">{reviews.filter(r=>rating==="All"||String(r.rating)===rating).map(r=><article key={r.name} className="rounded-2xl border border-[#D7E1EC] p-6"><p className="text-[#B6AA4E]">{"★".repeat(r.rating)}</p><p className="mt-4 text-lg leading-8 text-[#002358]">“{r.quote}”</p><p className="mt-5 text-sm font-bold text-[#002358]">{r.name}</p><p className="text-xs text-[#576277]">{r.place}</p></article>)}</div><div className="mt-12"><SectionTitle title={t("writeReview")}/><DemoForm fields={[t("name"),t("email"),t("destination"),t("message")]} button={t("sendReview")}/></div></section></Shell>}
