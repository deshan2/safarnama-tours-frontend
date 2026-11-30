"use client";

import { useCopy } from "@/components/shared/use-copy";

import type { ReactNode, FormEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Heart, Star, Users } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { useLanguage } from "@/context/language-context";
import { useCurrency } from "@/hooks/use-currency";
import { useWishlist } from "@/context/wishlist-context";
import { localizedField, packages, photo, text } from "@/features/pages/page-data";

export function TourCard({ item, onCompare, compared }: { item: typeof packages[number]; onCompare?: (slug: string) => void; compared?: boolean }) {
  const t = useCopy(); const { formatCurrency } = useCurrency(); const { language } = useLanguage(); const { isSaved, toggle } = useWishlist(); const saved = isSaved(item.slug);
  const title = localizedField(item, "title", language);
  const place = localizedField(item, "place", language);
  const badge = localizedField(item, "badge", language);
  return <article className="travel-card group relative" data-reveal><div className="relative aspect-[4/3] overflow-hidden"><Link href={`/tours/${item.slug}`}><img src={photo(item.image,900)} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/></Link><span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#002358]">{badge}</span><button type="button" aria-label={t("wishlist")} onClick={()=>toggle(item.slug)} className={`absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full ${saved?"bg-[#B6AA4E] text-[#002358]":"bg-white/95 text-[#002358]"}`}><Heart size={18} fill={saved?"currentColor":"none"}/></button></div><div className="p-5"><div className="mb-2 flex items-center justify-between text-xs text-[#576277]"><span>{place}</span><span className="inline-flex items-center gap-1 text-[#B6AA4E]"><Star size={13} fill="currentColor"/>{item.rating}</span></div><Link href={`/tours/${item.slug}`}><h3 className="text-xl text-[#002358]">{title}</h3></Link><div className="mt-4 flex flex-wrap gap-4 text-xs text-[#576277]"><span className="inline-flex items-center gap-1"><CalendarDays size={14}/>{item.days} {t("days")}</span><span className="inline-flex items-center gap-1"><Users size={14}/>{item.seats} {t("seats")}</span></div><div className="mt-5 flex items-end justify-between border-t border-[#EAF1F8] pt-4"><div><p className="text-xs text-[#576277]">{t("from")}</p><p className="font-[var(--font-heading)] text-xl font-bold text-[#002358]">{formatCurrency(item.price)}</p></div><Link href={`/tours/${item.slug}`} className="rounded-full bg-[#002358] px-4 py-2 text-xs font-bold text-white hover:bg-[#0D5DA7]">{t("viewDetails")}</Link></div>{onCompare && <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-[#576277]"><input type="checkbox" checked={!!compared} onChange={()=>onCompare(item.slug)} className="accent-[#0D5DA7]"/>{t("compare")}</label>}</div></article>;
}
