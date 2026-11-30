"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function NotFound(){const t=useCopy();return <Shell><section className="relative grid min-h-[75vh] place-items-center overflow-hidden px-6 pt-24 text-center text-white"><img src={photo("photo-1464822759023-fed622ff2c3b",1600)} alt="Mountain landscape" className="absolute inset-0 h-full w-full object-cover"/><div className="hero-overlay absolute inset-0"/><div className="relative z-10"><p className="text-xs font-bold tracking-[.3em]">SAFARNAMA TOURS</p><h1 className="mt-5 text-8xl">404</h1><h2 className="mt-4 text-3xl">{t("notFound")}</h2><p className="mt-4 text-white/75">{t("searchTrips")}</p><div className="mt-8 flex flex-wrap justify-center gap-3"><ButtonLink href="/" light>{t("backHome")}</ButtonLink><ButtonLink href="/tours" light>{t("tours")}</ButtonLink></div></div></section></Shell>}
