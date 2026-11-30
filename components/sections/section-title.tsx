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

export function SectionTitle({ eyebrow, title, description, center = false }: { eyebrow?: string; title: string; description?: string; center?: boolean }) {
  return <div className={`mb-9 max-w-3xl ${center ? "mx-auto text-center" : ""}`} data-reveal>{eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-[.22em] text-[#578398]">{eyebrow}</p>}<h2 className="text-3xl font-semibold leading-tight text-[#002358] md:text-4xl">{title}</h2>{description && <p className="mt-4 text-base leading-8 text-[#576277]">{description}</p>}</div>;
}
