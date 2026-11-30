"use client";

import { useCopy } from "@/components/shared/use-copy";

import type { ReactNode, FormEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Heart, Star } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { useLanguage } from "@/context/language-context";
import { useCurrency } from "@/hooks/use-currency";
import { useWishlist } from "@/context/wishlist-context";
import { localizedField, packages, photo, text } from "@/features/pages/page-data";

export function ImageCard({ image, title, meta, href, price, badge }: { image: string; title: string; meta: string; href: string; price?: string; badge?: string }) {
  const t = useCopy();
  return <article className="travel-card group" data-reveal><Link href={href} className="block"><div className="relative aspect-[4/3] overflow-hidden"><img src={photo(image,900)} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/>{badge && <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#002358]">{badge}</span>}<span className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-white text-[#002358] transition group-hover:bg-[#B6AA4E]"><ArrowUpRight size={18}/></span></div><div className="p-5"><p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#578398]">{meta}</p><h3 className="text-xl text-[#002358]">{title}</h3>{price && <p className="mt-3 text-sm text-[#576277]">{t("from")} <strong className="text-lg text-[#002358]">{price}</strong> <span>{t("perPerson")}</span></p>}</div></Link></article>;
}
