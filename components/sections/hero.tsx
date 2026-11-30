"use client";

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

export function Hero({ title, eyebrow, image = "photo-1470770841072-f978cf4d019e", subtitle }: { title: string; eyebrow?: string; image?: string; subtitle?: string }) {
  return <section className="relative flex min-h-[430px] items-end overflow-hidden bg-[#002358] pb-16 pt-36 text-white md:min-h-[500px] md:pb-20"><img src={photo(image,1800)} alt="" data-parallax className="absolute inset-0 h-full w-full object-cover"/><div className="hero-overlay absolute inset-0"/><div className="container relative z-10" data-reveal><p className="mb-4 text-xs font-bold uppercase tracking-[.28em] text-[#D8D18D]">{eyebrow ?? "SAFARNAMA TOURS"}</p><h1 className="max-w-4xl text-4xl font-semibold leading-tight md:text-6xl">{title}</h1>{subtitle && <p className="mt-5 max-w-2xl text-base text-white/80 md:text-lg">{subtitle}</p>}</div></section>;
}
