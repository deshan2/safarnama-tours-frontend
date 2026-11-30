"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function VisaPage(){const t=useCopy();const {language}=useLanguage();return <Shell><PageIntro title={t("visaTitle")} subtitle={t("visaIntro")} image="photo-1524231757912-21f4fe3a7200"/><section className="container py-14"><Notice>{t("disclaimer")}</Notice><div className="mt-8 grid gap-5 md:grid-cols-2">{countryInfo.map(c=><article key={c.country} className="travel-card flex flex-col sm:flex-row"><img src={photo(c.image,500)} alt={c.country} className="aspect-[16/9] w-full object-cover sm:aspect-auto sm:w-40"/><div className="flex-1 p-5"><h3 className="text-xl text-[#002358]">{localizedField(c,"country",language)}</h3><p className="mt-3 text-sm"><strong>{t("visaType")}:</strong> {localizedField(c,"visa",language)}</p><p className="mt-2 text-sm text-[#576277]"><strong>{t("processing")}:</strong> {localizedField(c,"processing",language)}</p><p className="mt-2 text-sm text-[#576277]"><strong>{t("fee")}:</strong> {localizedField(c,"fee",language)}</p></div></article>)}</div><div className="mt-12 grid gap-8 rounded-3xl bg-[#EAF1F8] p-7 md:grid-cols-2 md:p-10"><div><SectionTitle title={t("requestVisa")} description="Tell us your destination and intended travel date. Our team can help you understand the document checklist."/></div><DemoForm fields={[t("name"),t("email"),t("phone"),t("destination")]} button={t("requestVisa")}/></div></section></Shell>}
