"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function ConfirmationPage(){const t=useCopy();const params=useParams<{id:string}>();return <Shell><section className="container grid min-h-[70vh] place-items-center py-24 text-center"><div className="max-w-2xl"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#6F8B3A] text-white"><Check size={38}/></div><p className="mt-7 text-xs font-bold uppercase tracking-[.2em] text-[#578398]">SAFARNAMA TOURS</p><h1 className="mt-3 text-4xl text-[#002358]">{t("bookingConfirmed")}</h1><p className="mt-4 text-[#576277]">{t("bookingId")}: {params.id||"SAF-2026-1048"}</p><p className="mt-4 leading-8 text-[#576277]">Your booking summary and next steps will be shared with you by the travel team after confirmation of payment and documents.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><button onClick={()=>window.print()} className="rounded-full bg-[#002358] px-6 py-3 text-sm font-bold text-white">{t("invoice")}</button><ButtonLink href="/account">{t("account")}</ButtonLink></div></div></section></Shell>}
