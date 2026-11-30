"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function CustomCTA(){const t=useCopy();return <section className="section-dark py-16"><div className="container flex flex-col items-start justify-between gap-7 md:flex-row md:items-center"><div><p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-[#B6AA4E]">SAFARNAMA · YOUR WAY</p><h2 className="max-w-2xl text-3xl md:text-4xl">{t("customTrip")}</h2></div><ButtonLink href="/plan-my-trip" light>{t("planner")}</ButtonLink></div></section>}
