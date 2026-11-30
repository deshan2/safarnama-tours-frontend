"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Download, Heart, MapPin, MessageCircle, Plus, Search, Star, Users, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";
import { useLanguage } from "@/context/language-context";
import { articles, blogHeadings, countryInfo, destinationAttractions, faqItems, guides, legalSections, localizedField, milestones, packages, photo, places, sampleReviews, tourExclusions, tourHighlights, tourInclusions, tourItinerary } from "@/features/pages/page-data";
import { ButtonLink, DemoForm, Hero, ImageCard, Notice, PageIntro, SectionTitle, TourCard, useCopy, Shell } from "@/features/pages/page-ui";

export function BlogDetail(){const t=useCopy();const {language}=useLanguage();const params=useParams<{slug:string}>();const a=articles.find(x=>x.slug===params.slug)||articles[0];const articleTitle=localizedField(a,"title",language);const articleCategory=localizedField(a,"category",language);const articleExcerpt=localizedField(a,"excerpt",language);return <Shell><Hero title={articleTitle} subtitle={`${articleCategory} · ${a.date} · ${a.read} ${t("minutes")}`} image={a.image}/><article className="container max-w-4xl py-14"><p className="text-xl leading-9 text-[#576277]">{articleExcerpt}</p><div className="my-9 flex flex-wrap gap-4 text-sm"><button onClick={()=>navigator.clipboard?.writeText(window.location.href)} className="rounded-full border border-[#D7E1EC] px-4 py-2">{t("share")}</button><Link href="/blog" className="rounded-full border border-[#D7E1EC] px-4 py-2">{t("allPosts")}</Link></div>{blogHeadings[language].map((heading,i)=><section key={heading} className="my-10"><h2 className="mb-4 text-2xl text-[#002358]">{heading}</h2><p className="leading-8 text-[#576277]">{t("blogParagraph1")} {t("blogParagraph2")}</p>{i===0&&<img src={photo(a.image,1200)} alt={a.title} className="my-7 aspect-[16/8] w-full rounded-2xl object-cover"/>}</section>)}<DemoForm fields={[t("name"),t("email"),t("message")]} button={t("leaveComment")}/></article></Shell>}
