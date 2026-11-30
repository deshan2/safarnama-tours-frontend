"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function LegalPage({kind}:{kind:"terms"|"privacy"|"refund"}){const t=useCopy();const title=kind==="terms"?t("terms"):kind==="privacy"?t("privacyPolicy"):t("refundCancellation");const {language}=useLanguage();const sections=legalSections[language][kind];return <Shell><PageIntro title={title} subtitle={t("legalIntro")} image="photo-1470770841072-f978cf4d019e"/><article className="container max-w-4xl py-14"><Notice>{t("legalIntro")}</Notice>{sections.map((s,i)=><section key={s} className="my-9"><h2 className="text-2xl text-[#002358]">{i+1}. {s}</h2><p className="mt-4 leading-8 text-[#576277]">{t("legalBody")}</p></section>)}</article></Shell>}
