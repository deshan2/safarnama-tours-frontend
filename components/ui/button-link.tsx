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

export function ButtonLink({ href, children, light = false }: { href: string; children: ReactNode; light?: boolean }) {
  return <Link href={href} className={`inline-flex min-h-12 items-center gap-3 rounded-full px-6 text-sm font-bold transition hover:-translate-y-0.5 ${light ? "bg-white text-[#002358] hover:bg-[#B6AA4E]" : "bg-[#002358] text-white hover:bg-[#0D5DA7]"}`}>{children}<span className="grid h-7 w-7 place-items-center rounded-full border border-current"><ArrowUpRight size={15}/></span></Link>;
}
