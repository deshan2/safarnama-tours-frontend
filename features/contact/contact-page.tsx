"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function ContactPage(){const t=useCopy();return <Shell><PageIntro title={t("contact")} subtitle={t("contactIntro")} image="photo-1516321318423-f06f85e504b3"/><section className="container grid gap-12 py-14 lg:grid-cols-[1.1fr_.9fr]"><div><SectionTitle title={t("contactUs")} description={t("contactFormNote")}/><DemoForm fields={[t("name"),t("email"),t("phone"),t("destination"),t("message")]} button={t("send")}/></div><div className="space-y-4"><SectionTitle title={t("office")}/>{[[t("headOffice"),"Office 12, 2nd Floor, Business Plaza, Blue Area, Islamabad"],[t("lahore"),"Gulberg III, Lahore"],[t("karachi"),"Clifton Block 5, Karachi"]].map(([h,d])=><div key={h} className="rounded-2xl border border-[#D7E1EC] p-5"><h3 className="text-lg text-[#002358]">{h}</h3><p className="mt-2 text-sm leading-7 text-[#576277]">{d}</p><a className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#0D5DA7]" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d)}`}><MapPin size={15}/> Google Maps</a></div>)}<div className="rounded-2xl bg-[#002358] p-6 text-white"><p className="font-bold">+92 300 1234567</p><p className="mt-2 text-sm text-white/70">info@safarnamatours.pk</p><p className="mt-2 text-sm text-white/70">{t("hours")}</p><a href="https://wa.me/923001234567" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#002358]"><MessageCircle size={16}/>{t("whatsapp")}</a></div></div></section></Shell>}
